# Operations & Troubleshooting

LiteCR exposes two authenticated administrative endpoints on the Cloudflare Worker (authorized via `Authorization: Bearer <RUNNER_TOKEN>`).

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
