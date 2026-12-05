# 免费托管与执行器

LiteCR 既支持**零域名、零 Cloudflare 的纯 GitHub Action 模式**（30 秒开跑，详见 [快速开始](/zh/guide/quick-start.md)），也支持将完整控制面部署在 **Cloudflare Workers 免费层**（自带免费 `*.workers.dev` 地址，无需购买域名，含每天 10 万次请求 + SQLite Durable Objects 免费额度）。执行面通过 `PROVIDER` JSON 路由树自由组合，绝大多数个人与小团队都能做到 **0 美元基础设施费用**——同时获得**免托管带来的天然安全优势**：代码不经过任何第三方 SaaS，没有暴露在公网的常驻服务器需要打补丁或维护防火墙，GitHub Actions 临时 VM 用完即销毁，连 `self-hosted` 容器也仅发起出站 WebSocket 无需开放入站端口。

## 执行模式与执行器对比

| 模式 / 执行器 | 适用场景 | 检出完整代码 | 费用参考 |
|---|---|---|---|
| 纯 GitHub Action（`uses: litecr/litecr@main`） | 零域名、零 Cloudflare、30 秒极速体验 | 是（只读浅克隆） | GitHub Actions 免费额度 |
| `worker` | 极简 Worker 上手或末级兜底 | 否（直接读 diff） | Cloudflare 免费层（自带 `*.workers.dev`） |
| `github-actions`（热池 / 单次） | 公开仓 & 按需弹性扩容 | 是（只读浅克隆） | **公开仓无限免费**；私有仓用月度免费分钟数 |
| `self-hosted` | 开发机 / 家庭服务器 / GCE 免费容器 | 是（只读浅克隆 + mirror 缓存） | **闲置机或 GCE `e2-micro` Always Free 为 0 元** |
| `cascade` | 公开/私有分流 + 故障自动切换 | 取决于子执行器 | 自由叠加 |

---

## 1. GitHub Actions 热池（缩容到 0，公开仓免费）

GitHub Actions 免费提供**公开仓库无限标准 runner 分钟数**。开启 `pool` 模式后，Worker 在有任务时通过 `workflow_dispatch` 唤醒一台 Actions VM，VM 通过出站 WebSocket 连回 Worker 连续吃掉突发任务，空闲一段时间后自动退出并**缩容到 0**：

- **零长期挂机**：平时 0 台 VM 运行，不浪费配额。
- **无冷启动堆积**：一次启动连续处理多个 PR / 多轮 push，默认受 `maxRuntimeSec` 保护（安全上限 3000 秒，防止被 GitHub 6 小时硬杀）。
- **私有仓 fail-closed 隔离**：加上 `"visibility": "public"` 后，该 Actions 池**只会**接手显式公开仓库的 PR，未知或私有仓库一律拒接，绝不误耗私有分钟数。

在 runner 仓库放入 `.github/workflows/review.yml`：

```yaml
name: LiteCR Review Runner
on:
  workflow_dispatch:
    inputs:
      task_id:
        required: false
        type: string
      mode:
        required: false
        default: one-shot
        type: string
      pool_group:
        required: false
        type: string
      boot_id:
        required: false
        type: string
      idle_timeout_sec:
        required: false
        type: string
      max_runtime_sec:
        required: false
        type: string

jobs:
  review:
    uses: litecr/litecr/.github/workflows/review.yml@main
    with:
      task_id: ${{ inputs.task_id }}
      mode: ${{ inputs.mode }}
      pool_group: ${{ inputs.pool_group }}
      boot_id: ${{ inputs.boot_id }}
      idle_timeout_sec: ${{ inputs.idle_timeout_sec }}
      max_runtime_sec: ${{ inputs.max_runtime_sec }}
      review_model: anthropic:claude-sonnet-5-5
      review_verify: all
      review_diagram: auto
    secrets:
      WORKER_URL: ${{ secrets.WORKER_URL }}
      RUNNER_TOKEN: ${{ secrets.RUNNER_TOKEN }}
      BOT_SLUG: ${{ secrets.BOT_SLUG }}
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

对应的 Worker `PROVIDER` 配置片段：

```json
{
  "type": "github-actions",
  "repo": "my-org/litecr-runner",
  "workflow": "review.yml",
  "visibility": "public",
  "maxConcurrency": 2,
  "pool": {
    "idleTimeoutSec": 300,
    "maxRuntimeSec": 2700,
    "minIdle": 0,
    "startupTimeoutSec": 180
  }
}
```

---

## 2. Self-Hosted 容器（本机 / 闲置 VPS / Google Cloud Always Free）

`self-hosted` runner 只需要一条**出站 WebSocket** 连接到 Cloudflare Worker：
- 不需要公网 IP、域名或防火墙入站端口；
- 极轻量 `node:22-slim` 容器，内置 git mirror 缓存，换 PR 审查速度极快；
- **Google Cloud Always Free 方案**：Google Cloud 永久免费提供 1 台 `e2-micro`（美国区 `us-west1` / `us-central1` / `us-east1`、30 GB 标准磁盘），用 Container-Optimized OS 或 Debian 跑这条 `docker run` 即可获得 7×24 小时 0 元专属私有仓 runner：

```bash
docker run -d --name litecr-runner --restart unless-stopped \
  -e WORKER_URL=https://litecr.example.com \
  -e RUNNER_TOKEN=your-runner-token \
  -e BOT_SLUG=my-litecr-bot \
  -e REVIEW_MODEL=anthropic:claude-sonnet-5-5 \
  -e REVIEW_VERIFY=all \
  -e REVIEW_DIAGRAM=auto \
  -e ANTHROPIC_API_KEY=sk-ant-... \
  litecr
```

::: tip 关于 Cloud Run 与 `e2-micro`
Google Cloud Run 免费层按 HTTP 请求唤醒并缩容到 0，原生不适合保持空闲 WebSocket 长连接；因此当前阶段推荐用 **GCE Always Free `e2-micro`** 跑常驻 `self-hosted` 容器，或用 **GitHub Actions Warm Pool** 实现缩容到 0。
:::

---

## 3. Cascade 级联路由（推荐生产组合）

用 `cascade` 可以把公开仓路由到免费的 Actions 热池、把私有仓路由到你自己的 `self-hosted` 容器，并在二者离线或繁忙超过 `after` 秒时自动降级到 `worker` 直审：

```json
{
  "type": "cascade",
  "after": 120,
  "providers": [
    {
      "type": "github-actions",
      "repo": "my-org/litecr-public-runner",
      "workflow": "review.yml",
      "visibility": "public",
      "maxConcurrency": 2,
      "pool": { "idleTimeoutSec": 300, "maxRuntimeSec": 2700 }
    },
    {
      "type": "self-hosted",
      "visibility": "private",
      "offlineAfter": 60
    },
    {
      "type": "worker",
      "model": "google:gemini-2.5-flash",
      "maxConcurrency": 2
    }
  ]
}
```

你也可以部署好 Worker 后，直接打开内置 **`https://<你的-worker-域名>/admin`** 控制台，使用 `PROVIDER` 预设按钮一键切换并热保存，无需手动改完 `wrangler.jsonc` 再重新部署。详见 [内置 `/admin` 控制台与运维](/zh/tools/operations.md)。
