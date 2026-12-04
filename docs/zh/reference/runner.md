# Runner CLI 与环境变量

Checkout Runner 会在浅克隆的 PR 只读 worktree 上运行内置的 Vercel AI SDK 审查引擎（`core/agent.ts`）。

## CLI 命令

依赖 **Node.js 22.18+**（原生运行 TypeScript）与 **Git 2.31+**：

```bash
# 长连 WebSocket 守护进程（Self-Hosted 与 Actions 热池共用）
node cli.ts runner

# 单次任务执行（Actions 单次模式使用）
node cli.ts run-task <task-id>
```

启动时 `cli.ts` 会自动校验：
- 必填环境变量（`WORKER_URL`、`RUNNER_TOKEN`、`BOT_SLUG`）
- Git 版本（`>= 2.31`，用于 `GIT_CONFIG_*` 临时令牌注入）
- `REVIEW_MODEL`、`REVIEW_VERIFY_MODEL`、`REVIEW_DIAGRAM_MODEL` 的模型格式与对应厂商 API Key（并直接拦截旧版 Claude Code 别名）

## 环境变量参考

### 核心连接配置

| 变量名 | 是否必填 | 默认值 | 说明 |
|---|---|---|---|
| `WORKER_URL` | 必填 | — | Cloudflare Worker 根地址（如 `https://litecr.example.com`） |
| `RUNNER_TOKEN` | 必填 | — | 与 Worker Secret `RUNNER_TOKEN` 一致 |
| `BOT_SLUG` | 必填 | — | GitHub App slug |
| `REVIEW_AUTHORS` | 否 | `""` | 逗号分隔的允许自动审查作者列表（空表示所有人） |
| `RUNNER_NAME` | 否 | 主机名 | 在 `/status` 中展示的节点标识 |
| `RUNNER_CAPACITY` | 否 | `1` | 单个 runner 进程允许的最大并发审查数 |
| `WORK_DIR` | 否 | 临时目录 | 存放 bare git mirror 缓存与临时 PR worktree 的目录 |

### 模型、二次核查与架构图

| 变量名 | 默认值 | 说明 |
|---|---|---|
| `REVIEW_MODEL` | `anthropic:claude-sonnet-5-5` | 主审查模型（`anthropic:` / `openai:` / `google:` / `compatible:`） |
| `REVIEW_MAX_STEPS` | `40` | 单轮审查 agent 的最大只读工具调用步数 |
| `REVIEW_MAX_TOKENS` | `16384` | 单次模型调用最大输出 token |
| `REVIEW_TIMEOUT_MS` | `1800000`（30 分钟） | 单次审查总超时预算 |
| `REVIEW_VERIFY` | `off` | 对抗式 Verifier 开关：`off` · `blocking` · `all`（或 `true`/`1`） |
| `REVIEW_VERIFY_MODEL` | `REVIEW_MODEL` | 可选：覆盖二次核查使用的 `<provider>:<model>` |
| `REVIEW_VERIFY_TIMEOUT_MS` | `min(REVIEW_TIMEOUT_MS, 10m)` | 二次核查超时上限 |
| `REVIEW_DIAGRAM` | `off` | 可视化 PR 图开关：`off` · `auto`（`true`/`1`）· `always`（需 Worker 同时开 `DIAGRAMS=on`） |
| `REVIEW_DIAGRAM_MODEL` | `REVIEW_MODEL` | 可选：覆盖架构图提取模型 |
| `REVIEW_DIAGRAM_TIMEOUT_MS` | `min(REVIEW_TIMEOUT_MS, 5m)` | 架构图提取与渲染超时上限 |

### 模型厂商凭证

按所选模型前缀提供对应凭证即可：

- `ANTHROPIC_API_KEY`（可选 `ANTHROPIC_BASE_URL`，尾部 `/v1` 自动补齐）
- `OPENAI_API_KEY`（可选 `OPENAI_BASE_URL`）
- `GOOGLE_GENERATIVE_AI_API_KEY`（可选 `GOOGLE_BASE_URL`）
- `MODEL_API_KEY` + `MODEL_BASE_URL`（用于 `compatible:<model>`）

### 告警通知

| 变量名 | 说明 |
|---|---|
| `NOTIFY_WEBHOOK` | 可选告警 Webhook，runner 异常时发送 `{"text": "..."}` |
| `NOTIFY_COMMAND` | 可选本机告警命令，收到异常消息作为参数执行 |

## Docker 镜像

仓库内置极简 `Dockerfile`（基于 `node:22-slim`，仅含 `git` 与 `ca-certificates`，无外部 CLI 依赖）：

```bash
docker build -t litecr .
docker run -d --restart unless-stopped \
  -e WORKER_URL=https://litecr.example.com \
  -e RUNNER_TOKEN=... \
  -e BOT_SLUG=my-litecr-bot \
  -e REVIEW_MODEL=anthropic:claude-sonnet-5-5 \
  -e ANTHROPIC_API_KEY=... \
  litecr
```
