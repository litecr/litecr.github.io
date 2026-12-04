# 运维与排障指南

Cloudflare Worker 提供两个受 `Authorization: Bearer <RUNNER_TOKEN>` 保护的运维管理接口。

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
LiteCR 已统一到 Vercel AI SDK，不再支持旧版 Claude Code 别名（如 `sonnet`、`opus`、`haiku` 或 `[1m]` 后缀）。请把 `REVIEW_MODEL` 改为完整模型 ID，例如 `anthropic:claude-sonnet-5-5`、`openai:gpt-5` 或 `google:gemini-2.5-flash`。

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
