# Commands, Checks & Verdicts

LiteCR integrates cleanly with GitHub PR conversations, review threads, and branch protection rulesets.

## PR Commands

Anyone with **write** (or higher) permission on the repository can comment on a PR:

| Command | Behavior |
|---|---|
| `@<bot-slug> review` | Reacts with 👀 and forces a fresh review of the current PR `HEAD` (even if the head was already reviewed or auto-review is paused) |
| `@<bot-slug> pause` | Cancels pending auto-review tasks and pauses automatic reviews on this PR (state stored statelessly in a bot comment marker) |
| `@<bot-slug> resume` | Re-enables automatic reviews on this PR |

You can also click **Re-run** on the `pr-review-bot` Check Run in the GitHub Checks tab — it triggers the same re-review flow as `@<bot-slug> review` (permission-checked).

## Review Output Structure

Each review includes:

- **Inline comments** anchored to changed lines in the diff, categorized as blocking (`P1`/`P2`) or non-blocking notes (`P3`).
  - Local, unambiguous fixes include a GitHub **committable `suggestion` block** (supporting single-line, multi-line within the same diff hunk, and line deletions).
  - Multi-file or architectural fixes include a collapsible **`Prompt for AI agents`** block with one-click copy.
- **Previous findings**: on follow-up commits, each earlier finding is tracked as `fixed`, `still present`, or `withdrawn` without duplicating open threads.
- **Validation note**: states what files/diffs the reviewer (and optional Verifier) inspected.
- **Clean verdict**: when zero open issues remain, the review opens with `No issues found for <sha7>.`

## Thread Follow-Up & Auto-Resolve

When the PR author or someone with write access replies to a **bot-opened** review thread:

1. The Worker enqueues a `thread` verification task (requires the GitHub App to subscribe to **Pull request review comment** events).
2. LiteCR checks the reply against the actual code at the PR's current `HEAD` (treating the reply as a claim to verify, never as trusted instructions).
3. LiteCR replies in the thread (`Confirmed at <sha7>: …`, `Still present at <sha7>: …`, or clarification) and **automatically resolves the thread** once settled (`fixed` or accepted `clarified`).

## `CHECK` Modes & Merge Gating

Set `CHECK` on the Worker to control how strictly LiteCR enforces verdicts:

| `CHECK` Value | Check Run (`pr-review-bot`) | PR Review Event | Use Case |
|---|---|---|---|
| `off` | Disabled | `COMMENT` | Pure advisory comments |
| `info` *(default)* | `success` only when clean; `neutral` otherwise | `COMMENT` | Visible progress without blocking merges |
| `strict` | `failure` when blocking findings exist; `success` otherwise | `COMMENT` | Make `pr-review-bot` a required check in GitHub Rulesets |
| `full` | Same as `strict` | `REQUEST_CHANGES` on blocking findings; `APPROVE` otherwise | Full approval workflow (new `APPROVE` lifts prior `REQUEST_CHANGES`; minor notes remain visible in the review) |

::: tip Self-authored PR Fallback
If GitHub rejects `APPROVE` or `REQUEST_CHANGES` (for example on a PR opened by the App itself), LiteCR automatically retries the submission as `COMMENT` while preserving all inline comments.
:::
