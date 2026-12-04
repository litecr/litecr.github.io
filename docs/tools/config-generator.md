# Interactive Config Generator

Build a ready-to-paste `worker/wrangler.jsonc`, self-hosted Docker command, and optional `.github/review-bot.yml` tailored to your hosting topology and model providers.

<ConfigGenerator lang="en" />

## Next Steps

- Paste the generated `worker/wrangler.jsonc` into `worker/` and run `npx wrangler deploy`.
- Upload your secrets with `npx wrangler secret put` — see [Quick Start](/guide/quick-start.md) and [Worker Configuration](/reference/worker.md).
- For GitHub Actions Warm Pool repositories, copy the caller workflow in [Free Hosting & Providers](/guide/hosting-and-providers.md#_1-github-actions-warm-pool-scale-to-zero).
