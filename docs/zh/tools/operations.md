# 内置 `/admin` 控制台与运维

每个 LiteCR Cloudflare Worker 都自带一个零外部依赖的 **Settings & Status Panel**（`https://<你的-worker-域名>/admin`），同时保留命令行接口 `/status` 与 `/reconcile`。

## 内置 `/admin` 控制面板

在浏览器访问 **`https://<你的-worker-域名>/admin`**，输入 `ADMIN_TOKEN`（未单独设置时默认复用 `RUNNER_TOKEN`）即可登录。

### 运行时配置热生效（免重新部署）

所有运行时配置直接持久化在 Hub Durable Object 的 SQLite（`kv` 表）中，保存后立即对新 Webhook、定时对账与任务派发生效，无需再跑 `wrangler deploy`：

- **`CHECK`**：热切换审查结论与门禁模式（`off` / `info` / `strict` / `full`）。
- **`REVIEW_AUTHORS`**：热调整逗号分隔的自动审查作者白名单（留空对所有人生效）。
- **`DIAGRAMS` 与 `DIAGRAM_BRANCH`**：热开关 PR 架构图发布（`off` / `on`）与孤立分支名。
- **`NOTIFY_WEBHOOK`**：配置或清空告警通知 Webhook（`https://`）。
- **`PROVIDER`**：提供 `worker` / `self-hosted` / `github-actions` / `cascade` 一键预设模板与严格 JSON 校验，随时调整算力拓扑。
- **一键恢复默认值**：清晰标识当前生效来源（DO 覆盖 / `wrangler.jsonc` 默认值），支持一键清空覆盖回退到环境变量。

### 实时运维看板

- **全局统计**：实时展示 `pending`、`assigned`、`done`、`failed`、`skipped` 任务计数、在线 Runner 数与正在启动的热池节点。
- **在线 Runner 与最近任务**：查看在线 Self-Hosted / 热池节点的容量、支持能力与连接时长，以及最近 20 条任务的仓库、PR、执行器与报错摘要。
- **一键触发 Reconcile**：无需等待 15 分钟 Cron，点击按钮立即发起一次对账与重派。
- **高敏 Secrets 状态灯**：只读展示 `GITHUB_APP_PRIVATE_KEY`、`GITHUB_WEBHOOK_SECRET`、`RUNNER_TOKEN`、`ADMIN_TOKEN` 与模型 API Key 的“已配置 / 未配置”状态。

### 安全边界

- **Secrets 永不落库、永不回显**：所有私钥、Webhook 密钥与 API Key 继续只存在 Cloudflare Secrets 中，面板不写 DO 也不返回前端。
- **严格会话防护**：登录后签发 HMAC 签名 `HttpOnly; Secure; SameSite=Strict` 会话 Cookie（12 小时过期），所有写入操作均校验 CSRF Token、同源 `Origin` 与 CSP Nonce。
- **默认安全关闭**：未设置 `ADMIN_TOKEN` 与 `RUNNER_TOKEN`，或显式配置 `ADMIN_ENABLED=off` 时，`/admin` 路由自动关闭（返回 `404`）。

## 命令行运维接口（`POST /status` 与 `POST /reconcile`）

Cloudflare Worker 同时保留两个受 `Authorization: Bearer <RUNNER_TOKEN>` 保护的 JSON 接口。

## 查看 Worker 与 Runner 状态（`POST /status`）

```bash
curl -X POST https://<你的-worker-域名>/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

返回内容包括：
- **`counts`**：各状态任务统计（`pending`、`assigned`、`done`、`failed`、`skipped`）
- **`runners`**：当前在线的 Self-Hosted 与 Actions 热池节点、并发容量与连接时间
- **`booting`**：正在启动中的 Actions 热池 VM
- **`recent`**：最近 20 条任务的仓库、PR 号、commit SHA、触发类型、执行器与结果摘要

## 手动触发立即对账（`POST /reconcile`）

Worker 默认每 15 分钟通过 Cron（`*/15 * * * *`）自动对账。若刚修改了 `PROVIDER` 或刚上线新 runner，可立即手动触发一次：

```bash
curl -X POST https://<你的-worker-域名>/reconcile \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

## 常见问题排查

### Runner 启动报错 `legacy Claude Code alias ... is not a valid API model id`
LiteCR 采用 BYOA 直连各厂商 API，不再支持旧版 Claude Code 别名（如 `sonnet`、`opus`、`haiku` 或 `[1m]` 后缀）。请把 `REVIEW_MODEL` 改为完整模型 ID，例如 `anthropic:claude-sonnet-5-5`、`openai:gpt-5` 或 `google:gemini-2.5-flash`。

### 打开了 PR 但没有自动触发审查
1. 检查 Worker 与 Runner 的 `REVIEW_AUTHORS`：非空时仅自动审查列表中的作者（草稿 PR 也会自动跳过）。
2. 检查目标仓库 **base 分支** 上的 `.github/review-bot.yml` 是否配置了 `auto_review.enabled: false`、`base_branches` 或 `ignore_labels`。
3. 在 **GitHub App → Advanced → Recent Deliveries** 确认 Webhook 投递返回 `200`。
4. 在 PR 评论 `@<你的-bot-slug> review` 验证强制触发是否正常工作。

### 回复了 bot 的 thread 但没有反应，或没有自动 resolve
- 确认 GitHub App 已勾选订阅 **Pull request review comment** 事件。
- 确认 GitHub App 拥有 **Contents: Read & write** 权限（GitHub 的 GraphQL `resolveReviewThread` 强制要求该权限），且目标仓库安装页已接受最新权限更新。
- 仅 PR 作者或拥有仓库写权限的成员回复才会触发核实。

### 没有生成可视化 PR 架构图
- 必须**同时**满足：Worker 配置 `DIAGRAMS=on`，且 Checkout Runner 配置 `REVIEW_DIAGRAM=auto` 或 `always`（或在 `.github/review-bot.yml` 中配置 `diagram: auto|always`）。
- 在 `auto` 模式下，极小或纯文字改动会被智能跳过。
- 画图阶段为 fail-safe 设计，异常只会记在 runner 日志里，不会阻塞主审查。

### 安全升级 LiteCR

```bash
# 1. 拉取最新 main 并同步依赖
git pull --ff-only origin main
npm ci

# 2. 重新部署 Worker
cd worker && npx wrangler deploy

# 3. 重建并重启 Self-Hosted 容器（如使用）
docker build -t litecr . && docker restart litecr-runner
```
