# Repository Configuration

Every repository can customize LiteCR's review behavior without touching Worker or runner deployments.

## `.github/review-bot.yml`

Create `.github/review-bot.yml` (or `.yaml`) on your default / target branch.

::: warning Base-Branch Security Rule
LiteCR **always** reads `.github/review-bot.yml` from the PR's **base commit**, never from the PR head. Untrusted forks or pull requests cannot disable reviews, loosen path filters, or inject prompt instructions.
:::

### Full Example

```yaml
auto_review:
  enabled: true
  base_branches: ["main", "release/*"]   # only auto-review PRs targeting these branches
  ignore_labels: ["no-review", "wip"]    # skip auto-review when any of these labels is present
  labels: []                             # if non-empty, require at least one matching label

path_filters:                            # evaluated in order; leading `!` defaults to include-all
  - "!**/package-lock.json"
  - "!**/pnpm-lock.yaml"
  - "!dist/**"
  - "!**/*.generated.*"

path_instructions:                       # injected only when a matching file is in the filtered diff
  - path: "src/auth/**"
    instructions: "Check authorization, session handling, and tenant isolation on every endpoint."
  - path: ["migrations/**", "db/*.sql"]
    instructions: "Verify schema changes are backwards-compatible for zero-downtime rollout."

verify: all                              # optional: override runner REVIEW_VERIFY (all | blocking | off)
diagram: auto                            # optional: override runner REVIEW_DIAGRAM (auto | always | off)
```

### How Options Work

- **`auto_review`**: controls automatic reviews on PR open, reopen, ready-for-review, and push. Even when skipped (or paused via `@<bot> pause`), anyone with write access can still trigger a review on demand with `@<bot> review` or by clicking **Re-run** on the Check.
- **`path_filters`**: evaluated sequentially in gitignore-like order. Starting with negation patterns (`!dist/**`) includes everything except excluded paths. Filtering runs **before** Worker diff truncation so noisy lockfiles never eat into your diff budget.
- **`path_instructions`**: glob-scoped rules (`string` or `string[]`) injected into the prompt **only** when at least one changed file in the filtered diff matches the glob.
- **`verify` & `diagram`**: per-repository overrides for checkout runners (`diagram` still requires `DIAGRAMS=on` on the Worker).

## Repository Rule Files (`AGENTS.md`, `CLAUDE.md`, `.github/review-bot.md`)

On checkout runners, LiteCR automatically respects repository instructions placed in:

- `AGENTS.md` / `CLAUDE.md` (root and relevant subdirectories)
- `.github/review-bot.md` (free-form Markdown guidelines specifically for PR review)

Keep project-wide engineering conventions in `AGENTS.md` and PR-specific checklists or path rules in `.github/review-bot.yml` / `.github/review-bot.md`.

## Linked Issues Context

Before reviewing, LiteCR queries GitHub's `closingIssuesReferences` GraphQL field (capturing both `Fixes #123` keywords and GitHub's Development sidebar links) and supplies issue titles, bodies, labels, and recent comments as read-only context so the reviewer understands *why* the PR exists.

Cross-repository linked issues are only included when the linked repository is explicitly public (`isPrivate === false`), preventing private issue metadata from leaking across repository boundaries.
