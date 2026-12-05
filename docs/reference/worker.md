# Worker Configuration

The Cloudflare Worker (`worker/`) is the durable control plane for LiteCR. It is configured through `worker/wrangler.jsonc` (`vars`) and Cloudflare Worker Secrets (`npx wrangler secret put`).

## Secrets (`wrangler secret put`)

| Secret | Required | Description |
|---|---|---|
| `GITHUB_WEBHOOK_SECRET` | Yes | Shared secret used to verify `X-Hub-Signature-256` on incoming GitHub webhooks |
| `GITHUB_APP_PRIVATE_KEY` | Yes | PEM private key of your GitHub App (never leaves the Worker) |
| `RUNNER_TOKEN` | Yes | Long random shared secret authenticating self-hosted WebSockets, Actions claims, `/status`, `/reconcile`, and default `/admin` sign-in |
| `ADMIN_TOKEN` | No | Dedicated login token for the built-in `/admin` panel (falls back to `RUNNER_TOKEN` when unset) |
| `ANTHROPIC_API_KEY` | If using `worker` with `anthropic:` | Anthropic API key for in-Worker reviews |
| `OPENAI_API_KEY` | If using `worker` with `openai:` | OpenAI API key for in-Worker reviews |
| `GOOGLE_GENERATIVE_AI_API_KEY` | If using `worker` with `google:` | Google Gemini API key for in-Worker reviews |
| `MODEL_API_KEY` | If using `worker` with `compatible:` | API key for an OpenAI-compatible endpoint |

Optional custom base URLs (`ANTHROPIC_BASE_URL`, `OPENAI_BASE_URL`, `GOOGLE_BASE_URL`, `MODEL_BASE_URL`) can be set as Worker vars or secrets when using the in-Worker provider.

## Environment Variables (`vars`)

| Variable | Default | Description |
|---|---|---|
| `BOT_SLUG` | *(required)* | GitHub App slug (`@<slug> review` command, `<slug>[bot]` login) |
| `GITHUB_APP_ID` | *(required)* | Numeric GitHub App ID |
| `REVIEW_AUTHORS` | `""` *(everyone)* | Comma-separated GitHub logins whose PRs are auto-reviewed *(live-editable in `/admin`)* |
| `PROVIDER` | `{"type":"worker"}` | JSON provider tree (see schema below) *(live-editable in `/admin`)* |
| `CHECK` | `info` | Check Run & verdict mode: `off` · `info` · `strict` · `full` *(live-editable in `/admin`)* |
| `DIAGRAMS` | `off` | Enable orphan-branch visual PR diagram publishing: `off` · `on` *(live-editable in `/admin`)* |
| `DIAGRAM_BRANCH` | `pr-review-bot-assets` | Orphan branch storing PR SVG diagrams when `DIAGRAMS=on` *(live-editable in `/admin`)* |
| `NOTIFY_WEBHOOK` | `""` | Optional webhook URL receiving `{"text": "..."}` JSON alerts for stuck or failed tasks *(live-editable in `/admin`)* |
| `ADMIN_ENABLED` | `on` | Set to `off` to disable the built-in `/admin` panel routes completely |

::: tip Live Overrides via `/admin`
Variables marked as live-editable can be updated directly at `https://<your-worker-domain>/admin`. Overrides are persisted in the Hub Durable Object SQLite `kv` table, apply immediately with zero redeploys, and can be reset back to `wrangler.jsonc` defaults anytime. Secrets remain Cloudflare-only and are never stored in Durable Objects or echoed back.
:::

## `PROVIDER` JSON Schema

`PROVIDER` is a JSON object describing a single provider or a nested `cascade` tree.

### `self-hosted`

```json
{
  "type": "self-hosted",
  "offlineAfter": 60,
  "visibility": "private"
}
```

| Field | Default | Description |
|---|---|---|
| `offlineAfter` | `60` | Seconds with no connected runner before reporting `unavailable` to a parent `cascade` |
| `visibility` | *(any)* | Optional `"public"` or `"private"` repository filter (fail-closed) |

### `github-actions`

```json
{
  "type": "github-actions",
  "repo": "my-org/litecr-runner",
  "workflow": "review.yml",
  "ref": "main",
  "maxConcurrency": 2,
  "visibility": "public",
  "pool": {
    "idleTimeoutSec": 300,
    "maxRuntimeSec": 2700,
    "minIdle": 1,
    "startupTimeoutSec": 180
  }
}
```

| Field | Default | Description |
|---|---|---|
| `repo` | *(required)* | Runner repository (`owner/name`) where the GitHub App is installed with `Actions: write` |
| `workflow` | `review.yml` | Workflow filename under `.github/workflows/` |
| `ref` | `main` | Git ref used for `workflow_dispatch` |
| `maxConcurrency` | `2` | Maximum concurrent Actions jobs / pooled VMs |
| `visibility` | *(any)* | `"public"` (only explicitly public repos, fail-closed) or `"private"` |
| `pool` | `false` | `false` for one-shot; `true` or config object for scale-to-zero warm pool (`idleTimeoutSec`, `maxRuntimeSec` clamped to 3000s, `minIdle`, `startupTimeoutSec`) |

### `worker`

```json
{
  "type": "worker",
  "model": "google:gemini-2.5-flash",
  "maxConcurrency": 2,
  "maxDiffKB": 300
}
```

| Field | Default | Description |
|---|---|---|
| `model` | `anthropic:claude-sonnet-5-5` | BYOA `<provider>:<model>` spec |
| `maxConcurrency` | `2` | Max simultaneous in-Worker reviews |
| `maxDiffKB` | `300` | Maximum PR diff size in KB before truncation |
| `visibility` | *(any)* | Optional `"public"` or `"private"` filter |

### `cascade`

```json
{
  "type": "cascade",
  "after": 180,
  "providers": [ ... ]
}
```

| Field | Default | Description |
|---|---|---|
| `providers` | *(required)* | Ordered list of child providers (cascades may nest) |
| `after` | `180` | Seconds to wait on a busy child provider before failing over to the next matching provider |
| `visibility` | *(any)* | Optional `"public"` or `"private"` filter |
