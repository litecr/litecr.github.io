# Architecture

LiteCR separates **durable orchestration** (control plane) from **code inspection** (compute plane) so you never lose a review event, never expose your GitHub App private key to runners, and can swap compute providers without losing PR history.

## System Topology

```text
GitHub App Webhook (HMAC-SHA256)
          │ POST /webhook
          ▼
┌──────────────── Cloudflare Worker + Durable Object "Hub" ────────────────┐
│ • Verifies webhook signature & deduplicates delivery IDs                 │
│ • Persists review/command/thread tasks in DO SQLite                      │
│ • Runs 15-minute Cron reconciliation to catch missed heads or commands   │
│ • Mints 1-hour least-privilege installation tokens per task              │
│ • Updates Check Runs, resolves threads, publishes orphan-branch SVGs     │
└──────┬─────────────────────────┬──────────────────────────┬──────────────┘
       │ WebSocket /connect      │ workflow_dispatch        │ Direct HTTPS
       ▼                         ▼                          ▼
 Self-Hosted / Free VM    GitHub Actions (1-shot /     In-Worker Direct
 (outbound WS only)       Scale-to-zero Warm Pool)     (diff-only fallback)
       │                         │                          │
       └────────────┬────────────┘                          │
                    ▼                                       ▼
      Shared Core (core/review.ts + core/agent.ts)     core/llm.ts
      Shallow clone → 4 read-only tools → Verifier     Diff-only review
      → Optional @webfuse/archify SVG render
```

## Control Plane: Cloudflare Worker + SQLite Durable Object

A single Durable Object (`Hub`) serializes all state mutations in embedded SQLite:

1. **Delivery Deduplication**: every GitHub delivery ID is recorded before handling so redeliveries are safely ignored.
2. **Task Ledger**:
   - Auto reviews use key `repo#pr@headSha`. Pushing a new commit automatically marks any still-pending older head task as `skipped` so only the latest head is reviewed.
   - Explicit `@<bot> review` commands use `cmd:<repo>:<commentId>`.
   - Thread reply verifications use `thread:<repo>:<commentId>`.
3. **Leases & Retries**:
   - Self-hosted and Actions tasks carry a 60-minute lease; in-Worker tasks carry a 15-minute lease.
   - Every dispatch carries a monotonic `attempt` number; late results from superseded attempts are rejected.
   - Failed tasks retry with backoff (up to 3 attempts) and move down a `cascade` tree on failure.
4. **15-Minute Reconciliation Cron**: scans open non-draft PRs across all installations, creating missing head tasks, missed `@<bot> review` commands, or unanswered author thread replies within the last 24 hours.

## Stateless Memory: GitHub as Source of Truth

LiteCR deliberately stores **zero conversation history on runners**. Before every review, `core/review.ts` queries GitHub via GraphQL for:

- The bot's most recent review on the PR (including a hidden base64 metadata block for findings outside the diff).
- All bot-authored review threads, their resolution/outdated state, and any human replies.
- The incremental diff since the last reviewed commit (automatically falling back to the full diff after a force-push or base-branch merge).
- Linked closing issues (`closingIssuesReferences`) for intent context.

Because all continuity comes from GitHub itself, round 1 can run on your devbox, round 2 in a GitHub Actions Warm Pool, and round 3 inside the Cloudflare Worker with zero state migration.

## Revision Fence & Atomic Publishing

Before posting a review, the core re-reads the PR head SHA from GitHub:

- If the PR moved to a newer commit or was closed while the model was running, the stale review is discarded (`skipped: superseded`) instead of posting outdated comments.
- After posting a fresh review, findings confirmed as `fixed` or `withdrawn` are automatically resolved via the Worker's short-lived `contents: write` token.
- If a checkout runner returns validated diagram SVGs (and the Worker has `DIAGRAMS=on`), payloads over 256 KiB switch automatically from WebSocket to authenticated HTTP `POST /tasks/:id/result` to stay well under Cloudflare's 1 MiB WebSocket frame limit.

## Repository Layout (`litecr/litecr`)

```text
litecr/
├── worker/                   # Cloudflare Worker + Durable Object Hub + scheduler + orphan asset publisher
├── core/                     # Shared engine: llm.ts (BYOA multi-provider), agent.ts (4 read-only tools),
│                             # review.ts, verify.ts, diagram.ts, issues.ts, repo-config.ts, prompt.ts
├── runner/                   # Self-hosted WebSocket client, warm-pool draining, notifications
├── cli.ts                    # Entry point: `runner` (WS daemon/pool) and `run-task <id>` (one-shot)
├── .github/workflows/        # Reusable GitHub Actions workflow (`review.yml`)
├── examples/runner-repo/     # Copy-paste caller workflow for your runner repository
├── Dockerfile                # Lightweight Node 22 + git image (no external CLI)
└── test/                     # Unit tests + full wrangler dev E2E suite against a fake GitHub server
```
