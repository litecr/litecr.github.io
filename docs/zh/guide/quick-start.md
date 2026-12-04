# 快速开始

约 5 分钟即可完成一套自托管、零服务器费用的 LiteCR 部署。

## 前置条件

- 一个 Cloudflare 免费账号（用于 Cloudflare Workers + SQLite Durable Objects）
- 一个用于接收审查的 GitHub 账号或组织
- 至少一个模型厂商的 API Key（Anthropic / OpenAI / Google Gemini / 任意 OpenAI 兼容网关）
- 本地安装 Node.js 22.18+（以及可选 Docker）

## 第 1 步：创建 GitHub App

在 GitHub 打开 **Settings → Developer settings → GitHub Apps → New GitHub App**，按以下项填写：

- **Webhook URL**：先填占位地址（第 2 步部署完 Worker 后改回 `https://<你的-worker-域名>/webhook`）
- **Webhook secret**：生成一个高强度随机串（例如 `openssl rand -hex 32`）
- **Repository permissions（仓库权限）**：
  - **Contents**：`Read & write`（仅由 Worker 短时用于 resolve review thread 与写入孤立分支 SVG；runner 令牌一律收窄为 `Read-only`）
  - **Pull requests**：`Read & write`
  - **Issues**：`Read & write`（用于给命令评论点 👀 表情与读取 Linked Issues）
  - **Checks**：`Read & write`
  - **Actions**：`Read & write`（仅在使用 `github-actions` 执行器时需要）
- **Subscribe to events（订阅事件）**：
  - `Pull request`
  - `Issue comment`
  - `Pull request review comment`
  - `Check run`

创建完成后，记下 **App ID** 与 **App slug**，点击 **Generate a private key** 下载 `.pem` 私钥，并将 App 安装到你想审查的仓库。

## 第 2 步：部署 Cloudflare Worker 控制面

克隆仓库并安装依赖：

```bash
git clone https://github.com/litecr/litecr.git
cd litecr
npm ci
```

复制 `worker/wrangler.example.jsonc` 为 `worker/wrangler.jsonc`（或直接用 [交互式配置生成器](/zh/tools/config-generator.md) 一键生成），填好你的 App ID、Bot Slug 与 `PROVIDER` 路由：

```jsonc
{
  "$schema": "../node_modules/wrangler/config-schema.json",
  "name": "litecr-worker",
  "main": "src/index.ts",
  "compatibility_date": "2026-11-01",
  "triggers": { "crons": ["*/15 * * * *"] },
  "durable_objects": {
    "bindings": [{ "name": "HUB", "class_name": "Hub" }]
  },
  "migrations": [
    { "tag": "v1", "new_sqlite_classes": ["Hub"] }
  ],
  "vars": {
    "BOT_SLUG": "my-litecr-bot",
    "GITHUB_APP_ID": "123456",
    "CHECK": "full",
    "DIAGRAMS": "on",
    "PROVIDER": "{\"type\":\"worker\",\"model\":\"anthropic:claude-sonnet-5-5\"}"
  }
}
```

上传 Secrets（私钥与令牌均加密存储在 Cloudflare，绝不入库）并部署：

```bash
cd worker
npx wrangler secret put GITHUB_WEBHOOK_SECRET
npx wrangler secret put GITHUB_APP_PRIVATE_KEY < /path/to/app-private-key.pem
npx wrangler secret put RUNNER_TOKEN            # openssl rand -hex 32
npx wrangler secret put ANTHROPIC_API_KEY       # 或 OPENAI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY
npx wrangler deploy
```

部署完成后，把 Worker 的 `https://<你的域名>/webhook` 填回 GitHub App 的 **Webhook URL**。

## 第 3 步：验证运行（并按需接入 Checkout Runner）

1. 用 `POST /status` 检查 Worker 状态：

```bash
curl -X POST https://<你的域名>/status \
  -H "Authorization: Bearer $RUNNER_TOKEN"
```

2. 打开一个 PR（或在已有 PR 评论 `@<你的-bot-slug> review`），你会看到 bot 回复 👀、`pr-review-bot` Check Run 变绿并输出行内审查意见。
3. 当你需要**全量代码只读检索、跨家族 Verifier 二次核查以及可视化 PR 架构图**时，前往 [免费托管与执行器](/zh/guide/hosting-and-providers.md) 接入 **GitHub Actions 热池** 或 **Self-Hosted 容器**（无需改动任何 GitHub App 设置）。
