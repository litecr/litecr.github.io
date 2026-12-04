# 安全模型与最小权限

Pull Request（特别是来自 Fork 或外部贡献者的 PR）本质上是**不可信输入**。LiteCR 从第一天起就按纵深防御与最小权限原则设计，确保恶意 PR 无法窃取密钥、执行任意代码或篡改审查规则。

## 1. 免托管、零 SaaS 的最小攻击面边界

- LiteCR 完全运行在你自己的 Cloudflare 账号与执行节点上，**零第三方 SaaS** 经手你的代码、diff 或模型 API Key；
- **免托管天然更安全**：控制面跑在无服务器 Cloudflare Workers 边缘节点，执行面使用用完即毁的 GitHub Actions 临时 VM（零磁盘残留），不需要维护常驻公网服务器与操作系统补丁；即使搭配 `self-hosted` 容器也仅发起**出站 WebSocket**，**零入站公网端口暴露**；
- 源码与 diff 只在 GitHub、你自己的 Worker/Runner 与你配置的 BYOA 模型端点之间流转。

## 2. 最小权限令牌隔离

| 凭证 | 存放位置 | 权限范围与有效期 |
|---|---|---|
| **GitHub App 私钥** | **仅存放在 Cloudflare Worker Secret** | 用于签发 App JWT 与安装令牌，永不离开 Worker |
| **Webhook Secret** | Worker Secret + GitHub App | 校验每个入站 Webhook 的 `X-Hub-Signature-256` 签名 |
| **`RUNNER_TOKEN`** | Worker Secret + Runner 环境变量 | 鉴权 Runner WebSocket、任务领取与运维接口 |
| **Runner 任务令牌** | 每次任务临时驻留内存 | 仅限当前单个仓库、**1 小时有效**、显式收窄为 **`contents: read`** |
| **Worker 写入令牌** | 仅在 Worker 内存短时签发 | 仅在 resolve 已确认 thread 或向受保护孤立分支原子写入校验后 SVG 时使用 |

在 GitHub Actions 模式下，安装令牌**绝不**通过 `workflow_dispatch` inputs 传递（避免出现在 Actions 日志里），而是由任务进程使用 `RUNNER_TOKEN` 通过 HTTPS 直接向 Worker 领取。

## 3. 纯 Node 只读 Agent 沙箱

与直接调用带 Bash 权限的通用编码 CLI 不同，LiteCR 的 Checkout Agent（`core/agent.ts`）在进程内运行，**仅暴露 4 个纯 Node 只读工具**：

- `read_file`、`list_dir`、`glob_files`、`grep_files`
- **零 Shell 执行**：git diff 与提交历史由宿主代码在模型启动前生成并写入 `.pr-review/`。项目代码、npm scripts、Makefile 与 git hooks 绝不会被执行。
- **零文件写入与任意网络调用**：模型无法改动仓库文件，也无法向配置好的 LLM 端点之外发起网络连接。
- **Symlink 逃逸与 `.git` 隔离**：每次文件访问都先用 `fs.realpathSync` 规范化真实路径，只要落到 PR worktree 之外或 `.git` 目录之内即刻拒绝。
- **ReDoS 独立线程强杀**：`grep_files` 开启正则时运行在独立的 `node:worker_threads` 工作线程内，受硬性墙钟超时保护（默认 5 秒，且不超过审查剩余预算），并随 `AbortSignal` 立即终止，防止灾难性回溯卡死 runner。

## 4. 不可信输入加固

- **强制读取 base 分支配置**：`.github/review-bot.yml` 始终取自 PR 的 **base commit SHA**，Fork PR 无法篡改审查规则。
- **公开/私有 fail-closed 路由**：标为 `"visibility": "public"` 的执行器只接受显式确认公开（`repo_private === 0`）的仓库；未知可见性一律按私有处理。
- **跨仓库 Linked Issue 隔离**：来自其他仓库的关联 Issue 仅在来源仓库显式公开（`isPrivate === false`）时才纳入上下文。
- **受保护的孤立分支**：画图发布拒绝写入默认分支，也拒绝写入任何不含 `.pr-review-bot-assets` 根级归属标记的已有分支，并在提交前对 SVG 做安全消毒。
- **可信元数据绑定**：仓库名、PR 号、commit SHA 全部锁定在 Worker 任务载荷内，模型无法把评论重定向到其他 PR 或提交。
