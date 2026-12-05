# Free Hosting & Providers

LiteCR is built so that **you only pay for LLM tokens** (or use free-tier APIs) while keeping hosting cost at **$0** — and **shrinking your attack surface at the same time**. Running serverless on your own Cloudflare account and ephemeral GitHub Actions VMs means zero third-party SaaS middlemen, zero long-lived public servers to patch, and zero open inbound ports.

The Cloudflare Worker control plane runs comfortably within Cloudflare's Free plan (Workers + SQLite Durable Objects + Cron Triggers) on a free **`*.workers.dev`** URL — **no custom domain required**. Or skip Cloudflare altogether and run LiteCR as a **Standalone GitHub Action**. For Worker-managed reviews, pick any of the four composable providers below — or combine them with `cascade`.

## Hosting Options at a Glance

| Mode / Provider | Best For | Infra Cost | Full Repo Checkout | Verifier & Diagrams |
|---|---|---|---|---|
| **Standalone GitHub Action** | Zero-domain / zero-Cloudflare 30s start | $0 (GitHub Actions free tier) | Yes | Yes |
| **In-Worker (`worker`)** | Minimal Worker setup, instant fallback | $0 (CF Workers Free, `*.workers.dev`) | Diff only | No |
| **GitHub Actions Warm Pool** | Public OSS repos & bursty PRs | $0 (unlimited public minutes; 2,000 free private min/mo) | Yes | Yes |
| **Self-Hosted / Free VM** | Private repos, local proxies, lowest latency | $0 (existing devbox or GCE `e2-micro` Always Free) | Yes | Yes |
| **Cascade (`cascade`)** | Production reliability across free tiers | $0 | Automatic failover | Where supported |

---

## 1. GitHub Actions Warm Pool (Scale-to-Zero)

Standard GitHub Actions bots cold-boot a fresh VM for every single commit. LiteCR's **Warm Pool** (`pool: true`) solves this:

1. When a PR arrives and no pooled VM is connected, the Worker dispatches your runner workflow in `mode=pool`.
2. The Actions VM connects back to the Worker over WebSocket in an isolated pool group, reuses its Node environment and bare git mirrors across bursts of PRs, and runs each review in a clean in-memory agent.
3. Excess idle VMs above `minIdle` drain immediately; remaining idle VMs exit cleanly after `idleTimeoutSec` (default `300s`) or `maxRuntimeSec` (default `2700s`, automatically capped below the 90-minute job timeout minus `REVIEW_TIMEOUT_MS` so in-flight reviews are never cut short).
4. When idle, the pool scales back to **zero** — consuming zero minutes.

### Public vs. Private Split (Fail-Closed)

GitHub Actions gives **unlimited free minutes on public repositories**, while logs on public runner repos are publicly visible. LiteCR lets you safely take advantage of free public minutes without ever leaking private repository names or logs:

```json
{
  "type": "cascade",
  "after": 180,
  "providers": [
    {
      "type": "github-actions",
      "repo": "my-org/litecr-public-runner",
      "visibility": "public",
      "maxConcurrency": 2,
      "pool": { "idleTimeoutSec": 300, "maxRuntimeSec": 2700, "minIdle": 1 }
    },
    {
      "type": "github-actions",
      "repo": "my-org/litecr-private-runner",
      "visibility": "private",
      "maxConcurrency": 2,
      "pool": { "idleTimeoutSec": 180, "maxRuntimeSec": 2700, "minIdle": 0 }
    }
  ]
}
```

::: warning Fail-Closed Visibility Guarantee
A provider marked `"visibility": "public"` **only** accepts repositories explicitly confirmed public (`repo_private === 0`). If repository visibility is unknown or private, LiteCR refuses to route it to a public runner repository.
:::

### Runner Repository Setup

Create a runner repo, add `.github/workflows/review.yml` (copy from [`examples/runner-repo/.github/workflows/review.yml`](https://github.com/litecr/litecr/blob/main/examples/runner-repo/.github/workflows/review.yml)):

```yaml
name: LiteCR Runner

on:
  workflow_dispatch:
    inputs:
      task_id:
        required: false
        type: string
      mode:
        required: false
        default: one-shot
        type: string
      pool_group:
        required: false
        type: string
      boot_id:
        required: false
        type: string
      idle_timeout_sec:
        required: false
        type: string
      max_runtime_sec:
        required: false
        type: string

jobs:
  review:
    uses: litecr/litecr/.github/workflows/review.yml@main
    with:
      mode: ${{ inputs.mode }}
      task_id: ${{ inputs.task_id }}
      pool_group: ${{ inputs.pool_group }}
      boot_id: ${{ inputs.boot_id }}
      idle_timeout_sec: ${{ inputs.idle_timeout_sec }}
      max_runtime_sec: ${{ inputs.max_runtime_sec }}
      worker_url: ${{ vars.WORKER_URL }}
      bot_slug: ${{ vars.BOT_SLUG }}
      review_authors: ${{ vars.REVIEW_AUTHORS }}
      review_model: ${{ vars.REVIEW_MODEL }}
      review_verify: ${{ vars.REVIEW_VERIFY }}
      review_verify_model: ${{ vars.REVIEW_VERIFY_MODEL }}
      review_diagram: ${{ vars.REVIEW_DIAGRAM }}
      review_diagram_model: ${{ vars.REVIEW_DIAGRAM_MODEL }}
      review_max_steps: ${{ vars.REVIEW_MAX_STEPS }}
    secrets:
      RUNNER_TOKEN: ${{ secrets.RUNNER_TOKEN }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
      ANTHROPIC_BASE_URL: ${{ secrets.ANTHROPIC_BASE_URL }}
      OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      OPENAI_BASE_URL: ${{ secrets.OPENAI_BASE_URL }}
      GOOGLE_GENERATIVE_AI_API_KEY: ${{ secrets.GOOGLE_GENERATIVE_AI_API_KEY }}
      GOOGLE_BASE_URL: ${{ secrets.GOOGLE_BASE_URL }}
      MODEL_API_KEY: ${{ secrets.MODEL_API_KEY }}
      MODEL_BASE_URL: ${{ secrets.MODEL_BASE_URL }}
```

Set `WORKER_URL`, `BOT_SLUG`, and optional `REVIEW_*` under **Repository Variables**, and `RUNNER_TOKEN` plus your model keys / `*_BASE_URL` under **Repository Secrets**. Make sure your GitHub App is installed on the runner repo with **Actions: Read & write**.

---

## 2. Self-Hosted Runner & Free Cloud Container VMs

A `self-hosted` runner maintains a persistent **outbound WebSocket** to your Worker. It needs **no public IP, no reverse proxy, and no open inbound ports** — it works behind corporate NAT, home routers, or on free cloud VMs.

### Docker (Any Linux Machine or Free Cloud VM)

```bash
git clone https://github.com/litecr/litecr.git
cd litecr
docker build -t litecr .

docker run -d --name litecr-runner --restart unless-stopped \
  -e WORKER_URL=https://litecr.example.com \
  -e RUNNER_TOKEN="$RUNNER_TOKEN" \
  -e BOT_SLUG=my-litecr-bot \
  -e REVIEW_MODEL=anthropic:claude-sonnet-5-5 \
  -e REVIEW_VERIFY=all \
  -e REVIEW_DIAGRAM=auto \
  -e ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" \
  litecr
```

### Google Cloud Always Free (`e2-micro` Container VM)

Google Cloud's Always Free tier includes one `e2-micro` instance (in `us-west1`, `us-central1`, or `us-east1`) with 30 GB standard persistent disk:

1. Create an `e2-micro` VM using **Container-Optimized OS** (or Ubuntu + Docker).
2. Add a small swap file (e.g. 1 GB) if reviewing large monorepos.
3. Run the `docker run` command above with `--restart unless-stopped` and `RUNNER_CAPACITY=1`.

::: tip Note on Cloud Run
The current `self-hosted` runner holds a long-lived outbound WebSocket connection, which maps naturally to an Always Free VM (`e2-micro`, Oracle Cloud Always Free, or a spare dev machine). Request-driven scale-to-zero containers like Cloud Run throttle CPU when no inbound HTTP request is active; for scale-to-zero serverless execution today, use **GitHub Actions Warm Pool**.
:::

### Plain Node.js (Dev Machine / Local Gateway)

With Node 22.18+ and git 2.31+:

```bash
WORKER_URL=https://litecr.example.com \
RUNNER_TOKEN=... \
BOT_SLUG=my-litecr-bot \
REVIEW_MODEL=anthropic:claude-sonnet-5-5 \
ANTHROPIC_BASE_URL=http://localhost:5120 \
ANTHROPIC_API_KEY=none \
node cli.ts runner
```

---

## 3. In-Worker Direct Review (`worker`)

The default provider (`{"type":"worker"}`) requires **no runner at all**. The Cloudflare Worker fetches the PR diff via GitHub API and calls your configured model API directly from the edge.

```json
{
  "type": "worker",
  "model": "google:gemini-2.5-flash",
  "maxConcurrency": 2,
  "maxDiffKB": 300
}
```

Trade-off: the model sees only the diff (truncated at `maxDiffKB`) and cannot run checkout tools, Verifier, or SVG diagrams. It is ideal for getting started in 2 minutes or as the last safety net in a `cascade`.

---

## 4. Composable Cascade Failover

Combine providers so fast/free local machines handle everyday work, GitHub Actions Warm Pools pick up bursts or offline periods, and the Worker catches anything left:

```json
{
  "type": "cascade",
  "after": 180,
  "providers": [
    { "type": "self-hosted", "offlineAfter": 60 },
    { "type": "github-actions", "repo": "me/public-runner", "visibility": "public", "pool": true },
    { "type": "github-actions", "repo": "me/private-runner", "visibility": "private", "pool": true },
    { "type": "worker", "model": "google:gemini-2.5-flash" }
  ]
}
```

How failover works:
- If a provider is `unavailable` (e.g. no self-hosted runner online for `offlineAfter` seconds), LiteCR advances immediately to the next matching provider.
- If a provider is busy (`wait`) for more than `after` seconds, LiteCR falls through to the next tier.
- If a provider accepts a task and fails, the retry starts from the next matching provider in the cascade.
