---
type: home
title: Home
hero:
  name: LiteCR
  text: Free-Tier, Zero-SaaS AI PR Reviewer
  tagline: Own your GitHub App, mix any LLM via Vercel AI SDK, and scale across Cloudflare Workers, GitHub Actions Warm Pools, or Always Free VMs.
  image:
    src: /logo.svg
    alt: LiteCR
  actions:
    - theme: brand
      text: Get Started →
      link: /guide/quick-start.html
    - theme: alt
      text: Why LiteCR
      link: /guide/
    - theme: alt
      text: Config Generator
      link: /tools/config-generator.html
features:
  - title: Free-Tier Native Hosting
    details: Run the durable control plane on Cloudflare Workers Free, and pair it with in-Worker reviews, scale-to-zero GitHub Actions Warm Pools, or an Always Free container VM (such as GCE e2-micro) with zero public IP required.
  - title: Follow-Up Loop & Auto-Resolve
    details: Inspired by AgentConnect and re-architected to be stateless across providers. Tracks previous findings across pushes, verifies author replies against the latest commit, updates native Check Runs, and auto-resolves settled threads.
  - title: Private-Repo Visual PR Diagrams
    details: Inspired by PRLens. Renders light and dark SVG architecture diagrams via @webfuse/archify and publishes them to a guarded orphan branch in your own repository — zero external image hosts, fully safe for private repos.
  - title: Any Model + Adversarial Verifier
    details: Built end-to-end on the Vercel AI SDK with zero external CLI lock-in. Mix Anthropic, OpenAI, Google Gemini, or any OpenAI-compatible gateway across review, cross-family verification, and diagram generation.
  - title: Read-Only, Least-Privilege Security
    details: Your GitHub App private key never leaves the Worker. Runners receive 1-hour contents-read tokens and only 4 pure-Node worktree tools — no shell, no writes, symlink containment, and worker-isolated regex matching.
  - title: Built for Real Dev Workflows
    details: Ships multi-line committable GitHub suggestions, copy-ready Prompts for AI agents, linked issue context, base-branch .github/review-bot.yml rules, AGENTS.md/CLAUDE.md awareness, and @bot pause/resume controls.
---

<HomeOverview lang="en" />
