# Introduction & Why LiteCR

**LiteCR** is an open-source, self-hosted LLM pull request review engine that runs as **your own GitHub App**. Instead of paying per seat for a closed SaaS reviewer or settling for a stateless one-shot GitHub Action, LiteCR gives you an edge-orchestrated, read-only, multi-round review workflow you can host on free tiers.

## What Problem LiteCR Solves

Most teams evaluating AI code review run into an uncomfortable trade-off:

- **Closed SaaS reviewers** (CodeRabbit, Copilot Code Review, etc.) offer polished workflows, but charge per seat, route proprietary source code through third-party infrastructure, and lock you into opaque model selection.
- **One-shot GitHub Actions** avoid SaaS fees, but suffer from cold starts on every commit, lack cross-round memory and thread auto-resolution, and quietly drop reviews when webhooks or workflows hiccup.
- **Local single-machine bots** keep data private and maintain rich context, but stop working whenever that machine sleeps and rely on stateful local sessions tied to one specific coding CLI.

LiteCR bridges all three: **SaaS-grade review ergonomics, zero SaaS middleman, and $0 infrastructure cost to start.**

## Core Design Pillars

### 1. Free-Tier, Serverless Hosting — Cheaper *and* Safer
The control plane runs on **Cloudflare Workers + SQLite Durable Objects** (free tier eligible), handling webhook signature verification, deduplication, task queuing, and 15-minute reconciliation. Compute is pluggable and composable via a `PROVIDER` tree:

- **In-Worker** (`worker`): zero extra servers — reviews straight from the diff at the edge with your own model API.
- **GitHub Actions Warm Pool** (`github-actions` with `pool: true`): scale-to-zero ephemeral VMs that hold a WebSocket across back-to-back PRs, with fail-closed `visibility: "public" | "private"` routing so open-source repos use free public minutes while private repos stay on private runners.
- **Self-Hosted / Free VM** (`self-hosted`): run a lightweight Docker container or Node process on a dev machine or free cloud VM (like Google Cloud's Always Free `e2-micro`). Outbound WebSocket only — no public IP or inbound firewall rules.
- **Cascade** (`cascade`): automatically fail over from your devbox → Actions Warm Pool → in-Worker fallback.

Beyond **$0 server bills**, this serverless / zero-server design is **inherently safer**: no third-party SaaS servers ever touch your code, no long-lived public servers need OS patching or open inbound ports, and ephemeral Actions VMs leave zero residual state on disk.

### 2. Follow-Up Review Loop (Inspired by AgentConnect)
Inspired by [AgentConnect](https://github.com/agentconnect-md/agentconnect), LiteCR treats PR review as a conversation rather than isolated one-off comments:

- **Remembers previous rounds**: fetches its last review, unresolved threads, replies, and the incremental diff (`since-last.diff`), reporting each earlier finding as `fixed`, `still present`, or `withdrawn` without opening duplicate threads.
- **Verifies thread replies & auto-resolves**: when you reply to a bot thread, LiteCR inspects the current `HEAD`, replies with evidence, and resolves the thread once settled.
- **Native GitHub Check Runs**: surfaces `queued → in_progress → completed` status on every commit, supports one-click **Re-run**, and optionally gates merges with `CHECK=strict` or `CHECK=full`.
- **Stateless across providers**: unlike AgentConnect's sticky local agent session, LiteCR stores zero session state on runners — GitHub itself is the source of truth, so round 1 on your laptop and round 2 in GitHub Actions share full continuity.

### 3. Visual PR Understanding (Inspired by PRLens)
Inspired by PRLens, large diffs are much easier to review when you can see the structural impact first:

- Checkout runners extract structured architecture / dataflow views and render Camo-safe **light and dark SVGs** locally with `@webfuse/archify`.
- Instead of uploading diagrams to a third-party image host, the Worker validates the SVGs and commits them atomically to a guarded orphan branch (`pr-review-bot-assets`) inside the repository, maintaining a single sticky PR comment that works seamlessly on **private repositories**.

### 4. BYOA (Bring Your Own AI) & Cross-Family Verifier
LiteCR is **BYOA** from top to bottom with zero external coding CLI dependencies (no Claude Code CLI, Codex CLI, or Copilot CLI lock-in). Every path shares one `<provider>:<model>` syntax across Anthropic, OpenAI, Google Gemini, and any OpenAI-compatible endpoint (OpenRouter, Ollama, Cloudflare AI Gateway, self-hosted proxies).

To cut false positives, checkout runners support an optional **independent adversarial Verifier pass** (`REVIEW_VERIFY=all|blocking`) that can use a **different model family** (`REVIEW_VERIFY_MODEL=openai:gpt-5`) to attempt to disprove candidate findings, downgrade overstated severities, and strip faulty code suggestions before anything is posted.

### 5. Defense-in-Depth Read-Only Security
- The GitHub App private key lives **only** inside Cloudflare Worker secrets.
- Checkout runners receive 1-hour tokens scoped to a single repository with `contents: read`.
- The built-in checkout agent exposes only 4 pure-Node read-only tools (`read_file`, `list_dir`, `glob_files`, `grep_files`) with `realpath` containment, `.git` blocking, and worker-thread regex timeouts — no shell execution and no file writes.
- `.github/review-bot.yml` is always read from the PR's **base commit** so untrusted forks cannot weaken checks or inject prompts.

### 6. Built for Real Dev Workflows
- **One-click committable suggestions**: inline findings on localized fixes emit GitHub's native single- and multi-line ```` ```suggestion ```` blocks so authors can commit fixes straight from the PR UI.
- **Copy-ready AI prompts**: cross-file or architectural findings include a collapsible **🤖 Prompt for AI agents** block ready to paste into your local coding assistant.
- **Full repository & issue context**: automatically reads linked GitHub issues, `AGENTS.md` / `CLAUDE.md` conventions, and path-scoped `.github/review-bot.yml` rules.
- **Zero-friction controls**: pause or resume automated reviews per PR with `@bot pause` / `@bot resume`, or force a fresh pass anytime with `@bot review` or GitHub's Check Run **Re-run** button.

## Next Steps

- Understand how components interact in [Architecture](/guide/architecture.md).
- Deploy your own instance in 10 minutes with [Quick Start](/guide/quick-start.md).
- Compare free-tier compute topologies in [Free Hosting & Providers](/guide/hosting-and-providers.md).
