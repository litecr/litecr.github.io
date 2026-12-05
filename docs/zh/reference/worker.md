# Worker 配置参考

Cloudflare Worker（`worker/`）是 LiteCR 的持久化控制面，通过 `worker/wrangler.jsonc` 中的 `vars` 以及 Cloudflare Worker Secrets（`npx wrangler secret put`）完成配置。

## Secrets（`wrangler secret put`）

| Secret | 是否必填 | 说明 |
|---|---|---|
| `GITHUB_WEBHOOK_SECRET` | 必填 | 校验 GitHub Webhook 请求头 `X-Hub-Signature-256` 的共享密钥 |
| `GITHUB_APP_PRIVATE_KEY` | 必填 | GitHub App 的 `.pem` 私钥（永不离开 Worker） |
| `RUNNER_TOKEN` | 必填 | 高强度随机串，用于鉴权 Self-Hosted WebSocket、Actions 任务领取、`/status`、`/reconcile` 以及 `/admin` 默认登录口令 |
| `ADMIN_TOKEN` | 可选 | 专用于内置 `/admin` 控制台的登录口令（未设置时自动复用 `RUNNER_TOKEN`） |
| `ANTHROPIC_API_KEY` | 使用 `worker` + `anthropic:` 时必填 | Worker 内直审调用 Anthropic 的 API Key |
| `OPENAI_API_KEY` | 使用 `worker` + `openai:` 时必填 | Worker 内直审调用 OpenAI 的 API Key |
| `GOOGLE_GENERATIVE_AI_API_KEY` | 使用 `worker` + `google:` 时必填 | Worker 内直审调用 Google Gemini 的 API Key |
| `MODEL_API_KEY` | 使用 `worker` + `compatible:` 时必填 | Worker 内直审调用 OpenAI 兼容网关的 API Key |

若在 Worker 直审模式使用自定义网关，可按需配置 `ANTHROPIC_BASE_URL`、`OPENAI_BASE_URL`、`GOOGLE_BASE_URL` 或 `MODEL_BASE_URL`。

## 环境变量（`vars`）

| 变量名 | 默认值 | 说明 |
|---|---|---|
| `BOT_SLUG` | *（必填）* | GitHub App slug（用于 `@<slug> review` 命令与 `<slug>[bot]` 身份识别） |
| `GITHUB_APP_ID` | *（必填）* | 数字型 GitHub App ID |
| `REVIEW_AUTHORS` | `""` *（所有人）* | 逗号分隔的 GitHub 用户名列表，仅自动审查这些作者的 PR *（可在 `/admin` 热修改）* |
| `PROVIDER` | `{"type":"worker"}` | JSON 格式的执行器路由树（见下方 schema） *（可在 `/admin` 热修改）* |
| `CHECK` | `info` | Check Run 与审查结论模式：`off` · `info` · `strict` · `full` *（可在 `/admin` 热修改）* |
| `DIAGRAMS` | `off` | 是否启用孤立分支可视化 PR 架构图发布：`off` · `on` *（可在 `/admin` 热修改）* |
| `DIAGRAM_BRANCH` | `pr-review-bot-assets` | `DIAGRAMS=on` 时存放 PR SVG 图的孤立分支名 *（可在 `/admin` 热修改）* |
| `NOTIFY_WEBHOOK` | `""` | 可选告警 Webhook URL，任务卡住或失败时发送 `{"text": "..."}` JSON *（可在 `/admin` 热修改）* |
| `ADMIN_ENABLED` | `on` | 设为 `off` 可完全关闭内置 `/admin` 控制台路由 |

::: tip 通过 `/admin` 热覆盖环境变量
标有“可在 `/admin` 热修改”的变量均可直接在 `https://<你的-worker-域名>/admin` 中保存至 Hub Durable Object SQLite（`kv` 表），无需重新部署即刻生效，且随时可一键恢复为 `wrangler.jsonc` 默认值。高敏 Secrets 始终仅留在 Cloudflare Secrets 中，绝不落库也不回显。
:::

## `PROVIDER` JSON 结构

`PROVIDER` 是一个 JSON 对象，可配置单个执行器或嵌套 `cascade` 级联树。

### `self-hosted`

```json
{
  "type": "self-hosted",
  "offlineAfter": 60,
  "visibility": "private"
}
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `offlineAfter` | `60` | 无在线 runner 超过该秒数后，向上层 `cascade` 报告不可用（`unavailable`） |
| `visibility` | *（不限）* | 可选 `"public"` 或 `"private"` 仓库可见性过滤（fail-closed） |

### `github-actions`

```json
{
  "type": "github-actions",
  "repo": "my-org/litecr-runner",
  "workflow": "review.yml",
  "ref": "main",
  "maxConcurrency": 2,
  "visibility": "public",
  "pool": {
    "idleTimeoutSec": 300,
    "maxRuntimeSec": 2700,
    "minIdle": 1,
    "startupTimeoutSec": 180
  }
}
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `repo` | *（必填）* | 运行 workflow 的 runner 仓库（`owner/name`），需已安装 App 并具备 `Actions: write` |
| `workflow` | `review.yml` | `.github/workflows/` 下的工作流文件名 |
| `ref` | `main` | 触发 `workflow_dispatch` 使用的分支或引用 |
| `maxConcurrency` | `2` | 最大并发 Actions 任务 / 热池 VM 数 |
| `visibility` | *（不限）* | `"public"`（仅显式公开仓，fail-closed）或 `"private"` |
| `pool` | `false` | `false` 为单次执行；`true` 或对象开启缩容到 0 热池（`idleTimeoutSec`、`maxRuntimeSec` 上限 3000 秒、`minIdle`、`startupTimeoutSec`） |

### `worker`

```json
{
  "type": "worker",
  "model": "google:gemini-2.5-flash",
  "maxConcurrency": 2,
  "maxDiffKB": 300
}
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `model` | `anthropic:claude-sonnet-5-5` | BYOA `<provider>:<model>` 模型标识 |
| `maxConcurrency` | `2` | Worker 内最大并发审查数 |
| `maxDiffKB` | `300` | 送审 diff 的最大体积（KB） |
| `visibility` | *（不限）* | 可选 `"public"` 或 `"private"` 过滤 |

### `cascade`

```json
{
  "type": "cascade",
  "after": 180,
  "providers": [ ... ]
}
```

| 字段 | 默认值 | 说明 |
|---|---|---|
| `providers` | *（必填）* | 按优先级排列的子执行器列表（支持嵌套） |
| `after` | `180` | 当前子执行器繁忙超过该秒数后，自动降级到下一个匹配的子执行器 |
| `visibility` | *（不限）* | 可选 `"public"` 或 `"private"` 过滤 |
