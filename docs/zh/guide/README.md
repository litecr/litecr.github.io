# 介绍与为什么选 LiteCR

**LiteCR** 是一个开源、自托管的 AI Pull Request 审查引擎，由原生 **GitHub App** 驱动。它把你的审查基础设施做到了极致轻量、**零第三方 SaaS**、**零固定服务器账单**，并自带接近资深工程师协作习惯的完整审查闭环。

## 为什么做 LiteCR？

大多数团队在引入 AI PR 审查时，往往被迫在三种不理想的方案之间二选一：

1. **按席位付费的 SaaS 审查工具**（CodeRabbit、GitHub Copilot Code Review 等）：每名开发者都要付月费，源码和 diff 经过第三方服务，而且很难自由更换模型或接入自有网关。
2. **一次性 GitHub Actions 脚本**：每次 push 只能盲审一遍，没有跨轮记忆，不会跟进开发者回复，不会自动 resolve thread，没有级联兜底，还经常重复贴评论。
3. **重型单机长会话工具**：必须维护一台常驻服务器和本地会话状态，机器离线、换机或并发一高，审查队列就会卡死或断档。

**LiteCR 把开源生态里的最佳想法融合到一个无状态、按需零成本的架构中：**

- **免托管免费运行，成本为零且更安全**：控制面跑在 **Cloudflare Workers + SQLite Durable Objects** 免费层；执行面可自由组合 **Worker 内直审**、用完即毁的 **GitHub Actions 缩容到 0 热池**（公开仓无限免费分钟数）或免公网 IP 的 **Self-Hosted 容器**（闲置开发机 / Google Cloud Always Free `e2-micro`）。免托管不仅省去服务器费用，还直接缩小攻击面——零第三方 SaaS 经手、无常驻公网服务器需打补丁、无入站端口暴露，且 Actions 临时 VM 用完即销毁。
- **受 [AgentConnect](https://github.com/agentconnect-md/agentconnect) 启发的跟进闭环 — 升级为完全无状态**：把 GitHub 自身作为唯一真相源。LiteCR 在新提交上追踪 `Previous findings`、识别开发者在 thread 里的回复并在最新 `HEAD` 核实后**自动 resolve thread**，且自带 `revision fence` 防止并发产生过时评论。
- **受 PRLens 启发的可视化 PR 架构图 — 私有仓原生安全**：为非平凡 PR 自动生成明/暗双主题 SVG 架构/数据流图，但**不传任何第三方图床**，而是由 Worker 把校验后的 SVG 原子写入孤立分支，直接通过 GitHub 原生 `raw` 链接渲染。
- **BYOA（自带任意 AI / API）+ 跨家族对抗式 Verifier**：不再依赖 Claude Code / Codex / Copilot CLI。一套 `<provider>:<model>` 语法通吃 Anthropic、OpenAI、Google Gemini 与任意 OpenAI 兼容网关，并支持用第二个独立模型专门证伪初审 finding、压低误报率。
- **纵深只读安全边界**：App 私钥永不离开 Worker；runner 只拿到单仓 1 小时 `contents: read` token 与 4 个纯 Node 只读工具（无 Shell、禁写、防 symlink 逃逸、ReDoS 独立线程强杀）；`.github/review-bot.yml` 强制从 base 分支读取。
- **真能省事的开发者工作流**：局部问题附带 GitHub 原生单/多行 ```` ```suggestion ```` 一键提交修复；跨文件复杂问题附可折叠、一键复制的 **🤖 Prompt for AI agents**；自动读取 Linked Issues、`AGENTS.md` / `CLAUDE.md` 与路径级 `.github/review-bot.yml` 规则，并支持 `@bot pause` / `@bot resume` 与原生 Check Run 一键 Re-run。

## 核心设计原则

| 原则 | LiteCR 如何落地 |
|---|---|
| **无状态协调** | 每轮只读最新 PR diff、历史 review 评论与 thread 状态；任意 runner 随时可接手下一轮 |
| **故障自愈** | 每 15 分钟 Cron 自动对账漏掉的 webhook、挂掉的 runner、滞留的 Check Run 与可重试失败 |
| **公开/私有 fail-closed 路由** | `visibility: "public"` 严格只匹配显式公开仓，未知可见性一律按私有处理 |
| **最小权限** | `contents: write` 仅限 Worker 内短时令牌用于 resolve thread 与提交校验后的 SVG |

## 下一步

- [系统架构](/zh/guide/architecture.md) — 看清 Worker、Durable Object 与各类执行器如何协作
- [快速开始](/zh/guide/quick-start.md) — 几分钟完成 GitHub App 创建、Worker 部署与首个执行器接入
- [免费托管与执行器](/zh/guide/hosting-and-providers.md) — 规划你的零成本托管组合
