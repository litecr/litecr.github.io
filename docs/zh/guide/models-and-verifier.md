# BYOA 多模型与对抗式 Verifier

LiteCR 原生支持 **BYOA（Bring Your Own AI，自带任意模型与 API）**，彻底移除对外部 CLI（Claude Code、Codex、Copilot CLI 等）的绑定。无论是 Worker 直审、GitHub Actions 热池还是 Self-Hosted 容器，都使用同一套简洁的模型配置语法。

## 统一的 `<provider>:<model>` 语法

| 前缀 | 对应厂商 / 接入方式 | 环境变量 |
|---|---|---|
| `anthropic:` *(默认)* | Anthropic Claude | `ANTHROPIC_API_KEY`（可选 `ANTHROPIC_BASE_URL`） |
| `openai:` | OpenAI（GPT / o 系列） | `OPENAI_API_KEY`（可选 `OPENAI_BASE_URL`） |
| `google:` | Google Gemini | `GOOGLE_GENERATIVE_AI_API_KEY`（可选 `GOOGLE_BASE_URL`） |
| `compatible:` | 任意 OpenAI 兼容端点（OpenRouter、LiteLLM、Ollama、自建网关） | `MODEL_API_KEY` + `MODEL_BASE_URL` |

不写前缀时默认解析为 `anthropic:`（例如 `claude-sonnet-5-5` 等价于 `anthropic:claude-sonnet-5-5`）。

::: warning 请使用完整的 API 模型 ID
请直接使用完整的 API 模型 ID（如 `anthropic:claude-sonnet-5-5`、`openai:gpt-5`、`google:gemini-2.5-pro`）。旧版 Claude Code 的短别名（如 `sonnet`、`opus`、`haiku` 或 `[1m]` 后缀）不再有效，启动时会直接报错提醒，避免跑完半天才 404。
:::

## 三阶段自由混搭

LiteCR 的一次深度审查分为三个独立阶段，每个阶段都能指定不同厂商的模型以平衡质量、延迟与成本：

```bash
# 1. 主审查模型（深度推理，通读 diff 与仓库上下文）
REVIEW_MODEL=anthropic:claude-opus-5-5

# 2. 对抗式二次核查模型（可选：换不同家族模型专门“挑刺”主审的误报）
REVIEW_VERIFY=all
REVIEW_VERIFY_MODEL=openai:gpt-5

# 3. 可视化架构图模型（可选：更快更省的轻量模型提取 JSON 图谱）
REVIEW_DIAGRAM=auto
REVIEW_DIAGRAM_MODEL=google:gemini-2.5-flash
```

## 为什么「对抗式 Verifier」能显著降噪？

AI 代码审查最让人头疼的不是“漏报”，而是**言之凿凿的误报**——例如误判一个已在别的模块检查过的空值、没看清类型收窄、或者给了一个破坏语法的 `suggestion`。

开启 `REVIEW_VERIFY`（`blocking` 仅核查阻塞项，`all` 核查全部 finding）后，LiteCR 会在初审结束后启动一个**完全独立的只读二次核查 agent**：

1. Verifier 拿到初审产出的每一条 finding，在同一个只读 worktree 里独立读代码、查调用链。
2. 它的唯一目标是**证伪**：
   - **Drop（剔除）**：代码逻辑实际成立、或者问题根本不存在，直接丢弃，绝不打扰开发者；
   - **Downgrade（降级）**：确有改进空间但并非真实 Bug，把过高的严重度从 Blocking 降为普通建议；
   - **Keep / Tighten（保留并修正）**：确认问题属实，并核查行号与 `suggestion` 块是否准确可提交。
3. 核查过程受独立超时预算 `REVIEW_VERIFY_TIMEOUT_MS` 约束；万一超时或接口波动，会自动回退保留初审结果，绝不让整个审查失败。

## 自建代理与兼容网关

如果你通过本地或内网网关（例如 Anthropic / OpenAI 兼容反代）调用模型，只需配置 `ANTHROPIC_BASE_URL`、`OPENAI_BASE_URL` 或 `compatible:<model>` + `MODEL_BASE_URL`；`core/llm.ts` 会自动规范化尾部 `/v1` 路径。
