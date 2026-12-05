# Quick Start

Get your own LiteCR instance running in **about 1 minute** — starting completely free on Cloudflare Workers with zero third-party code access.

## Prerequisites

- A GitHub account with permission to create a GitHub App
- A [Cloudflare account](https://dash.cloudflare.com/) (Free plan works)
- Node.js **22.18+** and Git **2.31+**
- An API key for at least one model provider (Anthropic, OpenAI, Google Gemini — including Gemini's free tier — or any OpenAI-compatible gateway)

## 1. Deploy the Cloudflare Worker

Clone `litecr/litecr` and deploy the default Worker first so you have your live `https://<your-worker-url>` ready:

```bash
git clone https://github.com/litecr/litecr.git
cd litecr && npm ci
cd worker
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler deploy
```

Note the deployed Worker URL printed by Wrangler (e.g. `https://litecr.<your-subdomain>.workers.dev`).

## 2. One-Click GitHub App Setup (GitHub App Manifest)

No need to click through 10 permission and webhook checkboxes manually — use your Worker's built-in **`/setup`** page (zero third-party touch) or create it directly from your browser below:

<AppManifestCreator lang="en" />

1. Confirm the pre-filled GitHub App on GitHub.
2. GitHub redirects back with your **App ID**, **App Slug**, **Webhook Secret**, and **Private Key** (`.pem`).
3. Put the printed `BOT_SLUG` and `GITHUB_APP_ID` into `worker/wrangler.jsonc`, upload the secrets (plus your AI provider key), and run `npx wrangler deploy` once more:

```bash
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_APP_PRIVATE_KEY < path/to/app.private-key.pem
npx wrangler secret put RUNNER_TOKEN            # any long random string
npx wrangler secret put ANTHROPIC_API_KEY       # or OPENAI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY
npx wrangler deploy
```

4. Click **Install App** and install it on the repositories you want reviewed.

::: tip Auto-hardening
Your Worker's `/setup` route automatically disables itself (`404`) the moment `GITHUB_APP_PRIVATE_KEY` or `GITHUB_WEBHOOK_SECRET` is configured (or set `SETUP_ENABLED="off"` explicitly).
:::

<details>
<summary><strong>Prefer creating the GitHub App manually?</strong> (Click to expand)</summary>

Open **GitHub → Settings → Developer settings → GitHub Apps → New GitHub App**:

| Setting | Value |
|---|---|
| **Webhook URL** | `https://<your-worker-domain>/webhook` |
| **Webhook secret** | Generate a strong random string |
| **Pull requests** | Read & write |
| **Issues** | Read & write |
| **Contents** | Read & write *(used only by the Worker to resolve threads and publish optional diagram SVGs; runners only receive `contents: read`)* |
| **Checks** | Read & write *(recommended for the `pr-review-bot` Check Run)* |
| **Metadata** | Read-only |
| **Actions** | Read & write *(only needed if you use the `github-actions` provider)* |
| **Subscribe to events** | **Pull request**, **Issue comment**, **Pull request review comment**, **Check run** |

After creating the App, note the **App ID** and **App slug**, generate a **Private key** (`.pem`), and install it on the repositories you want reviewed. After deploying the Worker below, you can manage all runtime settings live from the built-in **`/admin`** panel.

</details>

::: tip Want full-repo checkout reviews, Verifier, and PR diagrams?
The in-Worker provider is the fastest way to verify your GitHub App wiring, but it sees only the PR diff. Next, upgrade to a **GitHub Actions Warm Pool** or **Self-Hosted / Free VM** runner so the agent can inspect full repository context, run adversarial verification, and render SVG diagrams.
:::

## 3. Open `/admin` & Verify It Works

1. Open **`https://<your-worker-domain>/admin`** in your browser and sign in with your `ADMIN_TOKEN` (defaults to `RUNNER_TOKEN`):
   - Live-edit `CHECK`, `REVIEW_AUTHORS`, `DIAGRAMS`, `DIAGRAM_BRANCH`, `NOTIFY_WEBHOOK`, and `PROVIDER` — saved directly to Durable Object SQLite with **zero redeploys**.
   - Inspect online runners, task counts, recent runs, and trigger **Reconcile** with one click.
2. Open a test PR (or comment `@<your-bot-slug> review` on an existing PR).
3. Watch the `pr-review-bot` Check Run transition from `queued` → `in_progress` → `completed`.
4. Prefer the CLI? Check Worker health anytime:

```bash
curl -X POST https://litecr.example.com/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

## Next Steps

- Learn about live overrides, security boundaries, and troubleshooting in [Worker `/admin` Panel & Ops](/tools/operations.md).
- Set up $0 full-checkout runners in [Free Hosting & Providers](/guide/hosting-and-providers.md).
- Configure cross-family verification in [Models & Verifier](/guide/models-and-verifier.md).
- Enable private-repo-safe architecture diagrams in [Visual PR Diagrams](/guide/visual-diagrams.md).
