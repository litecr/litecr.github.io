---
type: home
title: Home
hero:
  name: LiteCR
  text: Free-Tier, Zero-SaaS AI PR Reviewer
  tagline: Own your GitHub App with BYOA (Bring Your Own AI), running serverless on Cloudflare Workers, GitHub Actions Warm Pools, or Always Free VMs.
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
  - title: Free-Tier Serverless — Cheaper & Safer
    details: Run the control plane on Cloudflare Workers Free and pair it with in-Worker reviews, ephemeral GitHub Actions Warm Pools, or an Always Free VM — zero server bills, no third-party SaaS, and no exposed inbound ports to maintain.
  - title: Follow-Up Loop & Auto-Resolve
    details: Inspired by AgentConnect and re-architected to be stateless across providers. Tracks previous findings across pushes, verifies author replies against the latest commit, updates native Check Runs, and auto-resolves settled threads.
  - title: Private-Repo Visual PR Diagrams
    details: Inspired by PRLens. Renders light and dark SVG architecture diagrams via @webfuse/archify and publishes them to a guarded orphan branch in your own repository — zero external image hosts, fully safe for private repos.
  - title: BYOA + Adversarial Verifier
    details: Bring Your Own AI with zero vendor or CLI lock-in. Use one provider:model syntax across Anthropic, OpenAI, Google Gemini, or any OpenAI-compatible gateway — and pair a second model family to disprove false positives.
  - title: Read-Only, Least-Privilege Security
    details: Your GitHub App private key never leaves the Worker. Runners receive 1-hour contents-read tokens and only 4 pure-Node worktree tools — no shell, no writes, symlink containment, and worker-isolated regex matching.
  - title: Built for Real Dev Workflows
    details: Ships multi-line committable GitHub suggestions, copy-ready Prompts for AI agents, linked issue context, base-branch .github/review-bot.yml rules, AGENTS.md/CLAUDE.md awareness, and @bot pause/resume controls.
---

<HomeOverview lang="en" />
