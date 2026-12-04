# Quick Start

Get your own LiteCR instance running in about 10 minutes — starting completely free on Cloudflare Workers.

## Prerequisites

- A GitHub account with permission to create a GitHub App
- A [Cloudflare account](https://dash.cloudflare.com/) (Free plan works)
- Node.js **22.18+** and Git **2.31+**
- An API key for at least one model provider (Anthropic, OpenAI, Google Gemini — including Gemini's free tier — or any OpenAI-compatible gateway)

## 1. Create a GitHub App

Open **GitHub → Settings → Developer settings → GitHub Apps → New GitHub App**:

| Setting | Value |
|---|---|
| **Webhook URL** | `https://<your-worker-domain>/webhook` |
| **Webhook secret** | Generate a strong random string (save it for step 2) |
| **Pull requests** | Read & write |
| **Issues** | Read & write |
| **Contents** | Read & write *(used only by the Worker to resolve threads and publish optional diagram SVGs; runners only receive `contents: read`)* |
| **Checks** | Read & write *(recommended for the `pr-review-bot` Check Run)* |
| **Metadata** | Read-only |
| **Actions** | Read & write *(only needed if you use the `github-actions` provider)* |
| **Subscribe to events** | **Pull request**, **Issue comment**, **Pull request review comment**, **Check run** |

After creating the App:
1. Note the **App ID** and **App slug** (from its URL, e.g. `my-litecr-bot`).
2. Generate and download a **Private key** (`.pem`).
3. Click **Install App** and install it on the repositories you want reviewed (plus your runner repository if using GitHub Actions).

## 2. Deploy the Cloudflare Worker

Clone `litecr/litecr` and configure `worker/wrangler.jsonc`:

```bash
git clone https://github.com/litecr/litecr.git
cd litecr
npm ci
cd worker
cp wrangler.example.jsonc wrangler.jsonc
```

Edit `worker/wrangler.jsonc` with your route, `BOT_SLUG`, `GITHUB_APP_ID`, `REVIEW_AUTHORS`, and `PROVIDER`. You can generate a ready-to-paste `wrangler.jsonc` with the [Interactive Config Generator](/tools/config-generator.md).

Minimal zero-server example (runs directly inside the Worker using Gemini):

```jsonc
{
  "name": "litecr-worker",
  "main": "src/index.ts",
  "compatibility_date": "2026-11-01",
  "workers_dev": false,
  "routes": [{ "pattern": "litecr.example.com", "custom_domain": true }],
  "durable_objects": { "bindings": [{ "name": "HUB", "class_name": "Hub" }] },
  "migrations": [{ "tag": "v1", "new_sqlite_classes": ["Hub"] }],
  "triggers": { "crons": ["*/15 * * * *"] },
  "vars": {
    "BOT_SLUG": "my-litecr-bot",
    "GITHUB_APP_ID": "123456",
    "REVIEW_AUTHORS": "your-github-login",
    "CHECK": "full",
    "PROVIDER": "{\"type\":\"worker\",\"model\":\"google:gemini-2.5-flash\"}"
  }
}
```

Deploy and set secrets:

```bash
npx wrangler deploy
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/app.private-key.pem
npx wrangler secret put RUNNER_TOKEN            # any long random string
npx wrangler secret put GOOGLE_GENERATIVE_AI_API_KEY
```

::: tip Want full-repo checkout reviews, Verifier, and PR diagrams?
The in-Worker provider is the fastest way to verify your GitHub App wiring, but it sees only the PR diff. Next, upgrade to a **GitHub Actions Warm Pool** or **Self-Hosted / Free VM** runner so the agent can inspect full repository context, run adversarial verification, and render SVG diagrams.
:::

## 3. Verify It Works

1. Open a test PR (or comment `@<your-bot-slug> review` on an existing PR).
2. Watch the `pr-review-bot` Check Run transition from `queued` → `in_progress` → `completed`.
3. Check Worker health anytime:

```bash
curl -X POST https://litecr.example.com/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

## Next Steps

- Set up $0 full-checkout runners in [Free Hosting & Providers](/guide/hosting-and-providers.md).
- Configure cross-family verification in [Models & Verifier](/guide/models-and-verifier.md).
- Enable private-repo-safe architecture diagrams in [Visual PR Diagrams](/guide/visual-diagrams.md).
