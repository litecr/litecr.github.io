# Worker `/admin` Panel & Operations

Every LiteCR Cloudflare Worker ships with a built-in, zero-dependency **Settings & Status Panel** at `https://<your-worker-domain>/admin`, alongside authenticated CLI endpoints (`/status` and `/reconcile`).

## Built-in `/admin` Settings & Status Panel

Open **`https://<your-worker-domain>/admin`** and sign in with **GitHub OAuth** (reusing LiteCR's own GitHub App, gated by a fail-closed `ADMIN_USERS` allowlist) or your Worker `ADMIN_TOKEN` / `RUNNER_TOKEN`.

### Enabling "Sign in with GitHub"

No separate OAuth App is required — reuse your existing LiteCR GitHub App:

1. In your GitHub App settings (**General → Identifying and authorizing users**), add `https://<your-worker-domain>/admin/oauth/callback` as a **Callback URL** (automatically pre-filled if you created the App via `/setup`) and generate a **Client secret**.
2. Set `GITHUB_OAUTH_CLIENT_ID` and `ADMIN_USERS` (comma-separated GitHub logins, e.g. `alice,bob`) in `worker/wrangler.jsonc`.
3. Store the Client Secret in Cloudflare Secrets and redeploy:

```bash
cd worker
npx wrangler secret put GITHUB_OAUTH_CLIENT_SECRET
npx wrangler deploy
```

You can run GitHub OAuth alongside token login, or use **OAuth-only mode** (without `ADMIN_TOKEN` / `RUNNER_TOKEN` on the Worker). GitHub's user access token is used once to read `GET /user` and immediately discarded.

### What You Can Manage Live (Zero Redeploys)

Runtime settings are saved directly into the Hub Durable Object SQLite (`kv` table) and apply immediately to new webhooks, cron reconciliations, and runner dispatches:

- **`CHECK`**: Switch review gating live (`off`, `info`, `strict`, `full`).
- **`REVIEW_AUTHORS`**: Update the comma-separated auto-review allowlist (leave empty for everyone).
- **`DIAGRAMS` & `DIAGRAM_BRANCH`**: Toggle orphan-branch visual PR diagrams (`off` / `on`) and branch name.
- **`NOTIFY_WEBHOOK`**: Set or clear the Slack/Discord/Feishu failure alert webhook (`https://`).
- **`PROVIDER`**: Switch compute topology (`worker`, `self-hosted`, `github-actions`, or `cascade`) using quick presets or validated JSON.
- **Reset to env defaults**: Any field shows whether it is currently overridden in DO SQLite or inherited from `wrangler.jsonc`, and can be reset to env defaults with one click.

### Live Operations Dashboard

- **Status overview**: Real-time counts for `pending`, `assigned`, `done`, `failed`, and `skipped` tasks, plus online runner count and booting warm-pool VMs.
- **Online runners & recent runs**: Inspect connected self-hosted / warm-pool runners (capabilities, concurrency, connection age) and the latest 20 review tasks with verdict, provider, and error details.
- **One-click Reconcile**: Trigger an immediate sweep without waiting for the 15-minute Cron.
- **Secret health indicators**: Displays read-only `Configured` / `Not set` badges for `GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`, `RUNNER_TOKEN`, `ADMIN_TOKEN`, `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`, `ADMIN_USERS`, and AI provider API keys.

### Security Model

- **Secrets never leave Cloudflare**: High-sensitivity credentials are never written to Durable Object SQLite and never echoed back to the browser.
- **Hardened session cookies**: Signing in mints a domain-separated HMAC-signed `HttpOnly; Secure; SameSite=Lax` session cookie (12h TTL) with per-session CSRF token verification, `Origin` / `Sec-Fetch-Site` checks, and strict CSP nonces. Removing a login from `ADMIN_USERS` or rotating your Worker secret immediately invalidates affected sessions.
- **Fail-closed**: `/admin` is automatically disabled (`404`) unless a token (`ADMIN_TOKEN` / `RUNNER_TOKEN`) or full GitHub OAuth config (`GITHUB_OAUTH_CLIENT_ID` + `GITHUB_OAUTH_CLIENT_SECRET` + non-empty `ADMIN_USERS`) is set, or if `ADMIN_ENABLED=off`. Wildcards (`*`) and `[bot]` accounts are never accepted in `ADMIN_USERS`.

## CLI Endpoints (`POST /status` & `POST /reconcile`)

LiteCR also exposes two authenticated JSON endpoints on the Cloudflare Worker (authorized via `Authorization: Bearer <RUNNER_TOKEN>`).

## Inspect Worker & Runner Status (`POST /status`)

```bash
curl -X POST https://<your-worker-domain>/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

Returns:
- **`counts`**: totals by task state (`pending`, `assigned`, `done`, `failed`, `skipped`)
- **`runners`**: connected self-hosted and warm-pool runners with capacity and connection timestamp
- **`booting`**: Actions warm-pool VMs currently starting up
- **`recent`**: the latest 20 tasks with repo, PR number, head SHA, trigger type, provider, and result detail

## Trigger Immediate Reconciliation (`POST /reconcile`)

The Worker runs reconciliation automatically every 15 minutes via Cron (`*/15 * * * *`). To trigger a sweep immediately (for example after changing `PROVIDER` or bringing a runner online):

```bash
curl -X POST https://<your-worker-domain>/reconcile \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

## Common Issues & Fixes

### Runner exits at startup with `legacy Claude Code alias ... is not a valid API model id`
LiteCR uses direct provider APIs (BYOA), so legacy Claude Code aliases such as `sonnet`, `opus`, `haiku`, or `[1m]` suffixes are no longer accepted. Set `REVIEW_MODEL` to a full model ID such as `anthropic:claude-sonnet-5-5`, `openai:gpt-5`, or `google:gemini-2.5-flash`.

### PR was opened, but no review was created
1. Check `REVIEW_AUTHORS` on the Worker and runner — if non-empty, only listed GitHub logins receive automatic reviews (draft PRs are also skipped automatically).
2. Check `.github/review-bot.yml` on the repository's **base branch** for `auto_review.enabled: false`, `base_branches`, or `ignore_labels`.
3. Verify the GitHub App is installed on the repository and webhook deliveries in **GitHub App → Advanced → Recent Deliveries** return `200`.
4. Comment `@<your-bot-slug> review` on the PR to force an explicit review regardless of auto-review filters.

### Thread reply was ignored or thread was not auto-resolved
- Verify your GitHub App subscribes to the **Pull request review comment** event.
- Verify the App has **Contents: Read & write** permission (GitHub's GraphQL `resolveReviewThread` mutation requires it) and that the repository installation accepted the updated permissions.
- Only replies from the PR author or users with write access to the repository trigger verification.

### Visual PR diagrams did not appear
- Diagrams require **both** `DIAGRAMS=on` in `worker/wrangler.jsonc` **and** `REVIEW_DIAGRAM=auto|always` on a checkout runner (or `diagram: auto|always` in `.github/review-bot.yml`).
- With `REVIEW_DIAGRAM=auto`, trivial diffs are intentionally skipped.
- Check runner logs for validation messages; diagram errors are fail-safe and never block the review itself.

### Updating LiteCR Safely

```bash
# 1. Pull latest main
git pull --ff-only origin main
npm ci

# 2. Redeploy Worker
cd worker && npx wrangler deploy

# 3. Rebuild/restart self-hosted runner (if used)
docker build -t litecr . && docker restart litecr-runner
```
