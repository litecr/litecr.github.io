# 系统架构

LiteCR 把**持久化的控制面**与**可插拔、无状态的执行面**彻底解耦。

## 整体拓扑

```text
GitHub Webhooks / Cron (每 15 分钟)
           │
           ▼
┌─────────────────────────────────────────────────────┐
│       Cloudflare Worker + SQLite Durable Object     │
│  · Webhook HMAC-SHA256 验签与权限校验                │
│  · SQLite 任务队列、revision fence 与去重           │
│  · GitHub App 私钥隔离与按任务签发最小权限令牌        │
│  · Check Run 进度、自动 Resolve 与孤立分支 SVG 写入  │
└──────────────────────────┬──────────────────────────┘
                           │ PROVIDER 路由树 (含 Cascade)
       ┌───────────────────┼───────────────────┐
       ▼                   ▼                   ▼
┌──────────────┐   ┌──────────────┐    ┌──────────────┐
│  Worker 直审  │   │ Actions 热池  │    │ Self-Hosted  │
│  (免额外算力) │   │ (缩容到 0)    │    │ (本地/GCE)   │
│  读 Diff      │   │ 全量只读检出  │    │ 全量只读检出  │
└──────────────┘   └──────────────┘    └──────────────┘
```

## 控制面（Cloudflare Worker + SQLite Durable Object）

单个 Cloudflare Worker 搭配一个 SQLite 支持的 Durable Object（`Hub`）负责全部状态与安全边界：

1. **Webhook 接入**：校验 `X-Hub-Signature-256`，忽略非关注事件与草稿 PR，处理 `@<bot> review` / `pause` / `resume`、Check Run `rerequested`、以及 bot 所开 thread 的回复事件。
2. **Revision Fence（版本围栏）**：同一 PR 上有新 commit 推上来时，旧 commit 上尚未完成的任务会被标记为过时（superseded），确保 bot 绝不把旧提交的评论贴到新代码上。
3. **短时令牌签发**：App 私钥只存在于 Worker Secret。每分配一个任务，Worker 只为该仓库签发 1 小时有效的 `contents: read` 令牌；`contents: write` 仅在 Worker 内部极短时间用于 resolve 已确认的 thread 或原子写入校验后的 SVG。
4. **15 分钟 Cron 对账**：即使遇到 webhook 丢失、runner 断网或 Actions 排队超时，定时对账也会自动补单、清理超时任务、通知异常并按级联策略切换执行器。

## 执行面（纯 Vercel AI SDK）

所有执行器共用 `core/llm.ts` 与结构化输出协议，彻底告别外部 CLI 依赖：

- **Checkout Runners**（`self-hosted`、`github-actions` 单次/热池）：浅克隆目标仓库到共享 bare mirror，为每次审查创建独立只读 worktree，给 Vercel AI SDK agent 暴露 **4 个纯 Node 只读工具**（`read_file`、`list_dir`、`glob_files`、`grep_files`），并可选执行对抗式 **Verifier** 与 **Diagram** 阶段。
- **In-Worker Provider**（`worker`）：直接在 Cloudflare Worker 内通过 GitHub API 获取 diff 与必要上下文并调用 AI SDK 完成审查，零额外算力，非常适合快速上手或作为最后一级兜底。

## 为什么「无状态」是关键

传统审查 bot 常把对话状态存在单机本地目录。LiteCR 只把 **GitHub 自身**（PR 历史 review、inline thread、最新 HEAD 与增量 diff）作为真相源：

- 第 1 轮在你的开发机跑，第 2 轮在 GitHub Actions 跑，第 3 轮切到 GCE 免费容器跑，**上下文零丢失**；
- `Previous findings` 会明确标出每条旧问题是 `fixed`、`still present` 还是 `withdrawn`；
- 开发者在 thread 回复后，LiteCR 在最新 HEAD 核实代码并在确认无误时自动 resolve。
