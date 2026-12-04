# Visual PR Diagrams

Inspired by **PRLens**, LiteCR can automatically generate light- and dark-theme SVG architecture and dataflow diagrams for non-trivial pull requests — **without uploading anything to a third-party image host** and **fully compatible with private repositories**.

## How It Works

1. **Diff Pre-Check**: on checkout runners (`self-hosted` or `github-actions`), `@webfuse/archify` evaluates whether the PR diff warrants a diagram (`REVIEW_DIAGRAM=auto` skips tiny or trivial diffs; `always` renders for every PR).
2. **Structured Extraction + Self-Repair**: the built-in read-only agent extracts a multi-view Archify `pr-pack` JSON specification (architecture, sequence, or dataflow views) and renders Camo-safe light + dark SVGs locally inside an isolated temp directory. If layout validation flags an issue, LiteCR runs up to 2 targeted self-repair rounds automatically.
3. **Least-Privilege Orphan-Branch Publishing**:
   - Runners remain strictly read-only (`contents: read`). They return the rendered SVG bundle to the Worker (automatically switching from WebSocket to authenticated HTTP upload when payloads exceed 256 KiB).
   - The **Worker** validates SVG safety (stripping scripts, event handlers, external references) and uses a short-lived `contents: write` token to commit the SVGs atomically onto an **orphan branch** (default `pr-review-bot-assets`).
4. **Sticky PR Comment**: the Worker creates or updates a single sticky PR comment embedding the light/dark SVGs via GitHub's native `<picture>` + `github.com/<owner>/<repo>/raw/<branch>/pr-<N>/<file>.svg` URLs — which GitHub proxies securely even for private repositories.

## Orphan-Branch Safety Guards

LiteCR enforces strict guardrails before touching any branch:

- **Never touches the default branch**: refuses to publish if `DIAGRAM_BRANCH` matches the repository's default branch.
- **Ownership marker required**: on first run, LiteCR creates a 0-parent orphan commit containing `.pr-review-bot-assets`. If a branch with the same name already exists without that marker file, LiteCR refuses to write to it.
- **Scoped updates**: only paths under `pr-<number>/*` are replaced, with automatic retry on concurrent 422 branch updates.
- **Fail-safe**: any diagram extraction, validation, or upload error is logged and ignored — your code review and Check Run verdict are never blocked by diagram generation.

## Enabling Visual Diagrams

Diagrams are **off by default** and enabled explicitly on both Worker and runner:

### 1. Worker (`worker/wrangler.jsonc`)

```jsonc
"vars": {
  "DIAGRAMS": "on",
  "DIAGRAM_BRANCH": "pr-review-bot-assets"
}
```

Ensure your GitHub App has **Contents: Read & write** (already required for auto-resolving review threads).

### 2. Runner Environment

```bash
REVIEW_DIAGRAM=auto                           # off | auto | always
REVIEW_DIAGRAM_MODEL=google:gemini-2.5-flash  # optional override; defaults to REVIEW_MODEL
REVIEW_DIAGRAM_TIMEOUT_MS=300000              # optional cap (default min(REVIEW_TIMEOUT_MS, 5 min))
```

### 3. Optional Per-Repository Override

Inside `.github/review-bot.yml` on the repository's **base branch**:

```yaml
diagram: auto    # auto | always | off
```
