# BYOA Models & Adversarial Verifier

LiteCR is **BYOA (Bring Your Own AI)** across every execution path — Cloudflare Worker, self-hosted runners, and GitHub Actions. Bring your own API keys or OpenAI/Anthropic-compatible gateway with zero vendor or coding-CLI lock-in.

## Unified `<provider>:<model>` Syntax

Every model setting (`REVIEW_MODEL`, `REVIEW_VERIFY_MODEL`, `REVIEW_DIAGRAM_MODEL`, and the Worker provider's `model`) uses the same syntax:

| Prefix | Provider | Required Env Var(s) | Optional Base URL |
|---|---|---|---|
| `anthropic:` *(or bare ID)* | Anthropic Claude | `ANTHROPIC_API_KEY` | `ANTHROPIC_BASE_URL` |
| `openai:` | OpenAI (Chat Completions) | `OPENAI_API_KEY` | `OPENAI_BASE_URL` |
| `google:` | Google Gemini | `GOOGLE_GENERATIVE_AI_API_KEY` | `GOOGLE_BASE_URL` |
| `compatible:` | OpenRouter, Ollama, vLLM, LiteLLM, CF AI Gateway | `MODEL_API_KEY` + `MODEL_BASE_URL` | *(required)* |

::: warning Full Model IDs Required
Always specify a full API model ID (for example `anthropic:claude-sonnet-5-5`, `openai:gpt-5`, or `google:gemini-2.5-pro`). Legacy Claude Code aliases such as `sonnet`, `opus`, `haiku`, or `[1m]` suffixes are rejected at startup with a clear error message.
:::

### Examples

```bash
# Anthropic directly
REVIEW_MODEL=anthropic:claude-sonnet-5-5
ANTHROPIC_API_KEY=sk-ant-...

# OpenAI directly
REVIEW_MODEL=openai:gpt-5
OPENAI_API_KEY=sk-...

# Google Gemini (works with Gemini free tier too)
REVIEW_MODEL=google:gemini-2.5-flash
GOOGLE_GENERATIVE_AI_API_KEY=AIza...

# Any OpenAI-compatible gateway (OpenRouter, Ollama, LiteLLM, etc.)
REVIEW_MODEL=compatible:qwen/qwen3-coder
MODEL_BASE_URL=https://openrouter.ai/api/v1
MODEL_API_KEY=sk-or-...

# Local Anthropic-compatible proxy (automatically normalizes trailing /v1)
REVIEW_MODEL=anthropic:claude-opus-5-5
ANTHROPIC_BASE_URL=http://localhost:5120
ANTHROPIC_API_KEY=none
```

## Read-Only Checkout Agent Loop

On checkout runners (`self-hosted` and `github-actions`), LiteCR runs a built-in read-only review agent (`core/agent.ts`) equipped with four pure-Node tools confined to the PR worktree:

1. `read_file`: read file slices by line range
2. `list_dir`: inspect directory listings
3. `glob_files`: find files by glob pattern
4. `grep_files`: search text or regex across worktree files (regex matching runs in an isolated `worker_threads` Worker with a hard timeout to prevent ReDoS)

The diff, incremental diff since the last review, and commit list are materialized as read-only files under `.pr-review/`. If the agent reaches `REVIEW_MAX_STEPS` (default `40`), LiteCR performs one final tool-free pass to emit the structured JSON result cleanly.

## Cross-Family Adversarial Verifier

Single-pass LLM reviews frequently suffer from false positives, overstated severities, or suggestions that silently break surrounding code. LiteCR's optional **Verifier** (`core/verify.ts`) addresses this with a second independent pass:

- Runs with a fresh context and the same 4 read-only worktree tools.
- Instructed adversarially: try to **disprove** each candidate finding by checking the actual code, callers, and types.
- For each candidate, outputs one of:
  - `keep`: verified real bug/issue
  - `downgrade`: real issue, but should be a non-blocking note rather than blocking
  - `drop`: false positive — removed before posting
  - `drop_suggestion`: finding stays, but its auto-generated code suggestion is flawed and stripped
- **Zero overhead on clean PRs**: skipped automatically when the primary reviewer reports 0 findings.
- **Fail-safe**: if the Verifier errors, times out, or omits an item, LiteCR preserves the original finding rather than failing the review.

### Mixing Model Families Across Stages

You can assign a different provider/model to each stage:

```bash
# Primary review with Claude
REVIEW_MODEL=anthropic:claude-sonnet-5-5
ANTHROPIC_API_KEY=...

# Independent adversarial verification with OpenAI or Gemini
REVIEW_VERIFY=all               # off | blocking | all
REVIEW_VERIFY_MODEL=openai:gpt-5
OPENAI_API_KEY=...

# Fast diagram extraction with Gemini Flash
REVIEW_DIAGRAM=auto             # off | auto | always
REVIEW_DIAGRAM_MODEL=google:gemini-2.5-flash
GOOGLE_GENERATIVE_AI_API_KEY=...
```

Repositories can also override the verifier mode per repo in `.github/review-bot.yml` (`verify: all | blocking | off`).
