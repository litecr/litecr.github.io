# 快速开始

约 **1 分钟**即可在 Cloudflare Workers 免费层完成一套零服务器、代码零经第三方的 LiteCR 部署。

## 前置条件

- 一个 Cloudflare 免费账号（用于 Cloudflare Workers + SQLite Durable Objects）
- 一个用于接收审查的 GitHub 账号或组织
- 至少一个模型厂商的 API Key（Anthropic / OpenAI / Google Gemini / 任意 OpenAI 兼容网关）
- 本地安装 Node.js 22.18+

## 第 1 步：先部署 Cloudflare Worker 控制面

克隆仓库并直接部署默认 Worker，拿到你的 `https://<你的-worker-域名>`：

```bash
git clone https://github.com/litecr/litecr.git
cd litecr && npm ci
cd worker
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler deploy
```

记下 Wrangler 输出的 Worker 域名（例如 `https://litecr.<你的子域>.workers.dev`）。

## 第 2 步：一键创建 GitHub App（GitHub App Manifest）

不用再手动勾选十几个权限和 Webhook 事件——直接打开你自己的 Worker **`/setup`**（推荐，零第三方经手），或在下方由浏览器直连 GitHub 一键生成：

<AppManifestCreator lang="zh" />

1. 在跳转后的 GitHub 页面点确认，全部必需权限（`Pull requests` / `Issues` / `Checks` / `Contents`）与 4 个 Webhook 事件都会自动填好。
2. GitHub 自动回调并给出 **App ID**、**App Slug**、**Webhook Secret** 和 **私钥（`.pem`）**。
3. 把 `BOT_SLUG` 与 `GITHUB_APP_ID` 填入 `worker/wrangler.jsonc`，上传 Secrets（外加你的模型 API Key），再运行一次 `npx wrangler deploy`：

```bash
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_APP_PRIVATE_KEY < /path/to/app.private-key.pem
npx wrangler secret put RUNNER_TOKEN            # openssl rand -hex 32
npx wrangler secret put ANTHROPIC_API_KEY       # 或 OPENAI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY
npx wrangler deploy
```

4. 点击 **Install App** 将新建的 GitHub App 安装到你想审查的仓库。

::: tip 自动关闭保护
只要 `GITHUB_APP_PRIVATE_KEY` 或 `GITHUB_WEBHOOK_SECRET` 一经配置，Worker 上的 `/setup` 路由就会自动返回 `404` 停用（也可显式设置 `SETUP_ENABLED="off"`）。
:::

<details>
<summary><strong>更习惯手动创建 GitHub App？</strong>（点击展开）</summary>

在 GitHub 打开 **Settings → Developer settings → GitHub Apps → New GitHub App**，按以下项填写：

- **Webhook URL**：`https://<你的-worker-域名>/webhook`
- **Webhook secret**：生成一个高强度随机串（例如 `openssl rand -hex 32`）
- **Repository permissions（仓库权限）**：
  - **Contents**：`Read & write`（仅由 Worker 短时用于 resolve review thread 与写入孤立分支 SVG；runner 令牌一律收窄为 `Read-only`）
  - **Pull requests**：`Read & write`
  - **Issues**：`Read & write`（用于给命令评论点 👀 表情与读取 Linked Issues）
  - **Checks**：`Read & write`
  - **Actions**：`Read & write`（仅在使用 `github-actions` 执行器时需要）
- **Subscribe to events（订阅事件）**：`Pull request`、`Issue comment`、`Pull request review comment`、`Check run`

创建完成后记下 **App ID** 与 **App slug**，点击 **Generate a private key** 下载 `.pem` 私钥并安装到目标仓库。完成下方 Worker 部署后，所有运行时配置都可直接在内置 **`/admin`** 控制台热修改。

</details>

## 第 3 步：验证运行（并按需接入 Checkout Runner）

1. 打开内置 **`https://<你的域名>/admin`** 控制台，输入 `ADMIN_TOKEN`（未单独设置时默认复用 `RUNNER_TOKEN`）登录：
   - 直接可视化修改 `CHECK`、`REVIEW_AUTHORS`、`DIAGRAMS`、`DIAGRAM_BRANCH`、`NOTIFY_WEBHOOK` 与 `PROVIDER` 拓扑，持久化到 Durable Object SQLite，**保存即生效，无需重新 `wrangler deploy`**。
   - 实时查看在线 Runner、任务统计与最近审查记录，并支持一键触发 `Reconcile`。
   - 如偏好命令行，也可用 `POST /status` 检查状态：

```bash
curl -X POST https://<你的域名>/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

2. 打开一个 PR（或在已有 PR 评论 `@<你的-bot-slug> review`），你会看到 bot 回复 👀、`pr-review-bot` Check Run 变绿并输出行内审查意见。
3. 当你需要**全量代码只读检索、跨家族 Verifier 二次核查以及可视化 PR 架构图**时，前往 [免费托管与执行器](/zh/guide/hosting-and-providers.md) 接入 **GitHub Actions 热池** 或 **Self-Hosted 容器**（无需改动任何 GitHub App 设置），或在 [内置 `/admin` 控制台与运维](/zh/tools/operations.md) 了解更多面板能力。
