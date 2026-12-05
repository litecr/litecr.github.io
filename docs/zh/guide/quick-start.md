# 快速开始

按需选择最适合你的接入方式——**两种方案都无需购买域名**。

| | 方案 A：纯 GitHub Action（零域名零 Cloudflare） | 方案 B：Cloudflare Worker 完整控制面 |
|---|---|---|
| **域名 / 外部账号** | **不需要** — 仅需 GitHub + 1 个模型 API Key | **无需自备域名**（自带免费 `*.workers.dev`） |
| **上手耗时** | **约 30 秒**（复制 1 个 workflow YAML） | **约 3 分钟**（一键 Deploy + `/setup` 创建 App） |
| **全仓检索 / Verifier / 架构图** | ✅ 内置（运行在 GitHub Actions） | ✅ 通过 Actions 热池或 Self-Hosted 容器运行 |
| **适合场景** | 极速体验或单仓库使用 | 多仓库管理、自定义 Bot 身份、`/admin` 面板、私有仓自建 Runner |

---

## 方案 A：30 秒纯 GitHub Action（零域名、零 Cloudflare、零 GitHub App）

无需注册 Cloudflare、无需创建 GitHub App，也不用买域名。只需在仓库中新建 `.github/workflows/litecr.yml`，并在 **Settings → Secrets and variables → Actions** 添加一个模型 API Key（`ANTHROPIC_API_KEY`、`OPENAI_API_KEY`、`GOOGLE_GENERATIVE_AI_API_KEY` 或 `MODEL_API_KEY`）：

```yaml
name: LiteCR Review

on:
  pull_request:
    types: [opened, reopened, synchronize, ready_for_review]
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]

permissions:
  contents: read        # 如需开启 `diagram: auto` 或自动 resolve thread，改为 `write`
  pull-requests: write
  issues: write

jobs:
  review:
    if: >-
      github.event_name != 'issue_comment' ||
      (github.event.issue.pull_request && !endsWith(github.event.comment.user.login, '[bot]'))
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: litecr/litecr@main
        with:
          model: anthropic:claude-sonnet-5-5
          # verify: blocking   # 可选：独立只读对抗式二次核查
          # diagram: auto      # 可选：自动生成 PR 可视化架构图（需 contents: write）
          # check: strict      # 存在 Blocking 问题时让工作流失败
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

- **完整引擎开箱即用**：包含全仓库只读工具（`read_file`、`grep`、`glob`、`git_log`、`git_blame`）、Linked Issues 上下文、`.litecr.yml` 规则、一键采纳建议、跨轮跟进、可选 Verifier 与孤立分支 SVG 图。
- **支持评论命令**：在 PR 评论 `@litecr review`、`@litecr pause` 或 `@litecr resume`，或在 review 讨论串直接回复让 LiteCR 核实修复（以 `github-actions[bot]` 身份发评）。
- **公开仓 Fork PR 安全**：外部 Fork 触发 `pull_request` / `pull_request_review_comment` 以及 `dependabot[bot]` 触发（GitHub 隐藏 Actions Secrets）时，LiteCR 会平滑跳过（退出码 `0`），不会把 CI 刷红。

---

## 方案 B：Cloudflare Worker（一键部署 + 内置 `/admin` 控制台）

适合多仓库统一管理、自定义 GitHub App 身份、15 分钟自动对账、内置 **`/admin`** 可视化热配置，或接自家 `self-hosted` 容器零分钟数审查私有仓。

::: tip 无需自备域名
每个 Cloudflare 免费账号都会分配免费的 **`https://<worker>.<你的子域>.workers.dev`** 地址，GitHub Webhook、`/setup` 和 `/admin` 均可直接使用。只有在你想自定义品牌域名，或需要从屏蔽了 `workers.dev` 的网络环境直连 `/admin` / Runner WebSocket 时，才需要绑定自己的域名。
:::

### 第 1 步：一键部署 Cloudflare Worker

**浏览器一键部署（无需本地安装 CLI）：**

<p>
  <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/litecr/litecr" target="_blank" rel="noopener noreferrer">
    <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
  </a>
</p>

<details>
<summary><strong>或用本地 Wrangler 命令行部署</strong>（Node.js 22.18+）</summary>

```bash
git clone https://github.com/litecr/litecr.git
cd litecr && npm ci
cd worker
cp wrangler.example.jsonc wrangler.jsonc
npx wrangler deploy
```

</details>

记下部署完成的 Worker 地址（例如 `https://litecr.<你的子域>.workers.dev`）。

### 第 2 步：一键创建 GitHub App（GitHub App Manifest）

不用再手动勾选十几个权限和 Webhook 事件——直接打开你自己的 Worker **`/setup`**（推荐，零第三方经手），或在下方由浏览器直连 GitHub 一键生成：

<AppManifestCreator lang="zh" />

1. 在跳转后的 GitHub 页面点确认，全部必需权限（`Pull requests` / `Issues` / `Checks` / `Contents`）与 4 个 Webhook 事件都会自动填好。
2. GitHub 自动回调并给出 **App ID**、**App Slug**、**Webhook Secret** 和 **私钥（`.pem`）**。
3. 把 `BOT_SLUG`、`GITHUB_APP_ID` 与 Secrets（`GITHUB_WEBHOOK_SECRET`、`GITHUB_APP_PRIVATE_KEY`、`RUNNER_TOKEN` 以及你的模型 API Key）填入 **Cloudflare Dashboard → Worker → Settings → Variables and Secrets**，或用本地 Wrangler 上传：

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

- **Webhook URL**：`https://<你的-worker-地址>/webhook`
- **Webhook secret**：生成一个高强度随机串（例如 `openssl rand -hex 32`）
- **Repository permissions（仓库权限）**：
  - **Contents**：`Read & write`（仅由 Worker 短时用于 resolve review thread 与写入孤立分支 SVG；runner 令牌一律收窄为 `Read-only`）
  - **Pull requests**：`Read & write`
  - **Issues**：`Read & write`（用于给命令评论点 👀 表情与读取 Linked Issues）
  - **Checks**：`Read & write`
  - **Actions**：`Read & write`（仅在使用 `github-actions` 执行器时需要）
- **Subscribe to events（订阅事件）**：`Pull request`、`Issue comment`、`Pull request review comment`、`Check run`

创建完成后记下 **App ID** 与 **App slug**，点击 **Generate a private key** 下载 `.pem` 私钥并安装到目标仓库。完成部署后，所有运行时配置都可直接在内置 **`/admin`** 控制台热修改。

</details>

### 第 3 步：验证运行（并按需接入 Checkout Runner）

1. 打开内置 **`https://<你的-worker-地址>/admin`** 控制台，输入 `ADMIN_TOKEN`（未单独设置时默认复用 `RUNNER_TOKEN`）登录：
   - 直接可视化修改 `CHECK`、`REVIEW_AUTHORS`、`DIAGRAMS`、`DIAGRAM_BRANCH`、`NOTIFY_WEBHOOK` 与 `PROVIDER` 拓扑，持久化到 Durable Object SQLite，**保存即生效，无需重新 `wrangler deploy`**。
   - 实时查看在线 Runner、任务统计与最近审查记录，并支持一键触发 `Reconcile`。
   - 如偏好命令行，也可用 `POST /status` 检查状态：

```bash
curl -X POST https://litecr.<你的子域>.workers.dev/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

2. 打开一个 PR（或在已有 PR 评论 `@<你的-bot-slug> review`），你会看到 bot 回复 👀、`pr-review-bot` Check Run 变绿并输出行内审查意见。
3. 当你需要**全量代码只读检索、跨家族 Verifier 二次核查以及可视化 PR 架构图**时，前往 [免费托管与执行器](/zh/guide/hosting-and-providers.md) 接入 **GitHub Actions 热池** 或 **Self-Hosted 容器**（无需改动任何 GitHub App 设置），或在 [内置 `/admin` 控制台与运维](/zh/tools/operations.md) 了解更多面板能力。
