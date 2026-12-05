# Quick Start

Pick the path that fits your workflow — **neither option requires buying a domain**.

| | Option A: Standalone GitHub Action | Option B: Cloudflare Worker (Full Control Plane) |
|---|---|---|
| **Domain / External Account** | **None** — GitHub + 1 model API key only | **No custom domain required** (free `*.workers.dev` included) |
| **Setup Time** | **~30 seconds** (copy 1 workflow YAML) | **~3 minutes** (1-click Deploy + `/setup` App Manifest) |
| **Full-Repo Tools, Verifier, Diagrams** | ✅ Built-in on GitHub Actions | ✅ Via Actions Warm Pool or Self-Hosted Runner |
| **Best For** | Trying LiteCR fast or single-repo setups | Multi-repo orgs, custom GitHub App name, `/admin` panel, self-hosted runners |

---

## Option A: 30-Second Standalone GitHub Action (Zero Domain, Zero Cloudflare)

No Cloudflare account, no GitHub App, and no domain needed. Drop `.github/workflows/litecr.yml` into your repository and add one model API key under **Settings → Secrets and variables → Actions** (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, or `MODEL_API_KEY`):

```yaml
name: LiteCR Review

on:
  pull_request:
    types: [opened, reopened, synchronize, ready_for_review]
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]

permissions:
  contents: read        # change to `write` if enabling `diagram: auto` or auto thread resolution
  pull-requests: write
  issues: write

jobs:
  review:
    if: >-
      github.event_name != 'issue_comment' ||
      (github.event.issue.pull_request && !endsWith(github.event.comment.user.login, '[bot]'))
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: litecr/litecr@main
        with:
          model: anthropic:claude-sonnet-5-5
          # verify: blocking   # optional independent read-only verifier
          # diagram: auto      # optional PR visual diagrams (needs contents: write)
          # check: strict      # fail workflow job on blocking issues
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

- **Full LiteCR engine included**: read-only full-repo tools (`read_file`, `grep`, `glob`, `git_log`, `git_blame`), linked-issue context, `.litecr.yml` rules, committable suggestions, cross-round follow-up, optional Verifier, and optional orphan-branch SVG diagrams.
- **Commands out of the box**: comment `@litecr review`, `@litecr pause`, or `@litecr resume` on any PR, or reply directly in a review thread (runs under `github-actions[bot]`).
- **Safe for public repos**: fork `pull_request` / `pull_request_review_comment` runs and `dependabot[bot]` runs (where GitHub withholds repository Actions secrets) skip cleanly with exit code `0` instead of failing CI.

---

## Option B: Cloudflare Worker (One-Click Deploy + `/admin` Panel)

Want a dedicated GitHub App identity, multi-repo Durable Object scheduling, 15-minute reconciliation, a built-in **`/admin`** panel, or zero-minute private-repo reviews via a self-hosted runner?

::: tip No Custom Domain Needed
Every Cloudflare free account includes a free **`https://<worker>.<subdomain>.workers.dev`** URL that works out of the box for GitHub webhooks, `/setup`, and `/admin`. You only need a custom domain if you want branded URLs or direct `/admin` / runner WebSocket access from regions where `workers.dev` is restricted.
:::

### 1. Deploy the Cloudflare Worker

**One-click in your browser (no CLI required):**

<p>
  <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/litecr/litecr" target="_blank" rel="noopener noreferrer">
    <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
  </a>
</p>

<details>
<summary><strong>Or deploy from the CLI with Wrangler</strong> (Node.js 22.18+)</summary>

```bash
git clone https://github.com/litecr/litecr.git
cd litecr && npm ci
cd worker
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler deploy
```

</details>

Note your deployed Worker URL (e.g. `https://litecr.<your-subdomain>.workers.dev`).

### 2. One-Click GitHub App Setup (GitHub App Manifest)

No need to click through 10 permission and webhook checkboxes manually — use your Worker's built-in **`/setup`** page (zero third-party touch) or create it directly from your browser below:

<AppManifestCreator lang="en" />

1. Confirm the pre-filled GitHub App on GitHub.
2. GitHub redirects back with your **App ID**, **App Slug**, **Webhook Secret**, and **Private Key** (`.pem`).
3. Add `BOT_SLUG`, `GITHUB_APP_ID`, and the secrets (`GITHUB_WEBHOOK_SECRET`, `GITHUB_APP_PRIVATE_KEY`, `RUNNER_TOKEN`, plus your model key such as `ANTHROPIC_API_KEY`) either in the **Cloudflare Dashboard → Worker → Settings → Variables and Secrets** or via Wrangler CLI:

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
| **Webhook URL** | `https://<your-worker-url>/webhook` |
| **Webhook secret** | Generate a strong random string |
| **Pull requests** | Read & write |
| **Issues** | Read & write |
| **Contents** | Read & write *(used only by the Worker to resolve threads and publish optional diagram SVGs; runners only receive `contents: read`)* |
| **Checks** | Read & write *(recommended for the `pr-review-bot` Check Run)* |
| **Metadata** | Read-only |
| **Actions** | Read & write *(only needed if you use the `github-actions` provider)* |
| **Subscribe to events** | **Pull request**, **Issue comment**, **Pull request review comment**, **Check run** |

After creating the App, note the **App ID** and **App slug**, generate a **Private key** (`.pem`), and install it on the repositories you want reviewed. After deploying the Worker, you can manage all runtime settings live from the built-in **`/admin`** panel.

</details>

::: tip Want full-repo checkout reviews, Verifier, and PR diagrams?
The in-Worker provider is the fastest way to verify your GitHub App wiring, but it sees only the PR diff. Next, upgrade to a **GitHub Actions Warm Pool** or **Self-Hosted / Free VM** runner so the agent can inspect full repository context, run adversarial verification, and render SVG diagrams.
:::

### 3. Open `/admin` & Verify It Works

1. Open **`https://<your-worker-url>/admin`** in your browser and sign in with your `ADMIN_TOKEN` (defaults to `RUNNER_TOKEN`):
   - Live-edit `CHECK`, `REVIEW_AUTHORS`, `DIAGRAMS`, `DIAGRAM_BRANCH`, `NOTIFY_WEBHOOK`, and `PROVIDER` — saved directly to Durable Object SQLite with **zero redeploys**.
   - Inspect online runners, task counts, recent runs, and trigger **Reconcile** with one click.
2. Open a test PR (or comment `@<your-bot-slug> review` on an existing PR).
3. Watch the `pr-review-bot` Check Run transition from `queued` → `in_progress` → `completed`.
4. Prefer the CLI? Check Worker health anytime:

```bash
curl -X POST https://litecr.<your-subdomain>.workers.dev/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

## Next Steps

- Learn about live overrides, security boundaries, and troubleshooting in [Worker `/admin` Panel & Ops](/tools/operations.md).
- Set up $0 full-checkout runners in [Free Hosting & Providers](/guide/hosting-and-providers.md).
- Configure cross-family verification in [Models & Verifier](/guide/models-and-verifier.md).
- Enable private-repo-safe architecture diagrams in [Visual PR Diagrams](/guide/visual-diagrams.md).
