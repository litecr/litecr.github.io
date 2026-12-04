# Runner CLI & Environment

Checkout runners execute reviews on a full shallow checkout of the pull request using the built-in Vercel AI SDK read-only agent (`core/agent.ts`).

## CLI Commands

Requires **Node.js 22.18+** (native TypeScript execution) and **Git 2.31+**:

```bash
# Long-running WebSocket daemon (self-hosted or warm-pool mode)
node cli.ts runner

# One-shot task execution (used by one-shot GitHub Actions mode)
node cli.ts run-task <task-id>
```

At startup, `cli.ts` validates:
- Required variables (`WORKER_URL`, `RUNNER_TOKEN`, `BOT_SLUG`)
- Git version (`>= 2.31`, required for `GIT_CONFIG_*` ephemeral token injection)
- Model specs and provider API keys for `REVIEW_MODEL`, `REVIEW_VERIFY_MODEL`, and `REVIEW_DIAGRAM_MODEL` (rejecting legacy Claude Code aliases immediately)

## Environment Variables

### Core Connection

| Variable | Required | Default | Description |
|---|---|---|---|
| `WORKER_URL` | Yes | — | Base URL of your Cloudflare Worker (e.g. `https://litecr.example.com`) |
| `RUNNER_TOKEN` | Yes | — | Must match the Worker's `RUNNER_TOKEN` secret |
| `BOT_SLUG` | Yes | — | GitHub App slug |
| `REVIEW_AUTHORS` | No | `""` | Comma-separated allowed authors for auto-review (empty = everyone) |
| `RUNNER_NAME` | No | hostname | Friendly label displayed in `/status` |
| `RUNNER_CAPACITY` | No | `1` | Maximum concurrent reviews per runner process |
| `WORK_DIR` | No | temp dir | Directory for bare git mirror caches and ephemeral PR worktrees |

### Models, Verifier & Diagrams

| Variable | Default | Description |
|---|---|---|
| `REVIEW_MODEL` | `anthropic:claude-sonnet-5-5` | Primary review model (`anthropic:`, `openai:`, `google:`, `compatible:`) |
| `REVIEW_MAX_STEPS` | `40` | Maximum read-only tool steps per agent pass |
| `REVIEW_MAX_TOKENS` | `16384` | Maximum output tokens per model call |
| `REVIEW_TIMEOUT_MS` | `1800000` (30m) | Overall per-review timeout budget |
| `REVIEW_VERIFY` | `off` | Adversarial verifier pass: `off` · `blocking` · `all` (`true`/`1`) |
| `REVIEW_VERIFY_MODEL` | `REVIEW_MODEL` | Optional `<provider>:<model>` override for the Verifier |
| `REVIEW_VERIFY_TIMEOUT_MS` | `min(REVIEW_TIMEOUT_MS, 10m)` | Timeout cap for the Verifier pass |
| `REVIEW_DIAGRAM` | `off` | Visual PR diagrams: `off` · `auto` (`true`/`1`) · `always` (also requires Worker `DIAGRAMS=on`) |
| `REVIEW_DIAGRAM_MODEL` | `REVIEW_MODEL` | Optional `<provider>:<model>` override for diagram extraction |
| `REVIEW_DIAGRAM_TIMEOUT_MS` | `min(REVIEW_TIMEOUT_MS, 5m)` | Timeout cap for diagram extraction + rendering |

### Model Provider Credentials

Provide the key(s) matching the provider prefixes configured above:

- `ANTHROPIC_API_KEY` (+ optional `ANTHROPIC_BASE_URL`; trailing `/v1` is normalized automatically)
- `OPENAI_API_KEY` (+ optional `OPENAI_BASE_URL`)
- `GOOGLE_GENERATIVE_AI_API_KEY` (+ optional `GOOGLE_BASE_URL`)
- `MODEL_API_KEY` + `MODEL_BASE_URL` (required for `compatible:<model>`)

### Notifications

| Variable | Description |
|---|---|
| `NOTIFY_WEBHOOK` | Optional URL receiving `{"text": "..."}` JSON alerts on runner errors |
| `NOTIFY_COMMAND` | Optional local command invoked with the alert message as its argument |

## Docker Image

The repository includes a minimal `Dockerfile` based on `node:22-slim` with only `git` and `ca-certificates` — no external CLI installations:

```bash
docker build -t litecr .
docker run -d --restart unless-stopped \
  -e WORKER_URL=https://litecr.example.com \
  -e RUNNER_TOKEN=... \
  -e BOT_SLUG=my-litecr-bot \
  -e REVIEW_MODEL=anthropic:claude-sonnet-5-5 \
  -e ANTHROPIC_API_KEY=... \
  litecr
```
