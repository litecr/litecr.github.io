---
type: home
title: 首页
hero:
  name: LiteCR
  text: 零服务器费的开源 AI PR 审查引擎
  tagline: 自托管 GitHub App + 纯 Vercel AI SDK 引擎，原生运行在 Cloudflare Workers、GitHub Actions 热池与免费容器之上。
  image:
    src: /logo.svg
    alt: LiteCR
  actions:
    - theme: brand
      text: 快速开始 →
      link: /zh/guide/quick-start.html
    - theme: alt
      text: 为什么选 LiteCR
      link: /zh/guide/
    - theme: alt
      text: 配置生成器
      link: /zh/tools/config-generator.html
features:
  - title: 零服务器费，弹性免费托管
    details: 控制面跑在 Cloudflare Workers + SQLite Durable Objects 免费层（含 15 分钟 Cron 对账不丢单）；执行面按需组合 Worker 直审、GitHub Actions 缩容到 0 热池与 GCE Always Free 容器，并用 Cascade 级联兜底。
  - title: 跟进式审查闭环 + 自动 Resolve
    details: 吸收 AgentConnect 理念并做成完全无状态：跨轮追踪 Previous findings，开发者回复后在最新 HEAD 核实并自动 resolve thread，切换不同执行器也不丢上下文，自带 revision fence 防过时评论。
  - title: 私有仓原生的可视化 PR 架构图
    details: 吸收 PRLens 理念并消除第三方图床风险：自动生成明/暗双主题 SVG 架构/数据流图，由 Worker 校验后原子提交到带归属标记的孤立分支，私有仓库也能安全直显。
  - title: 纯 Vercel AI SDK + 跨家族对抗式 Verifier
    details: 告别外部 CLI 绑架，一套 provider:model 语法通吃 Anthropic、OpenAI、Gemini 与任意 OpenAI 兼容网关；主审、二次核查、画图可跨厂商混搭，用独立只读模型专门证伪误报。
  - title: 纵深只读安全模型，代码零出边界
    details: "零第三方 SaaS，App 私钥永不离开 Worker；runner 只拿单仓 1 小时 contents: read 令牌与 4 个纯 Node 只读工具（无 Shell、禁写、防 symlink 逃逸、正则 ReDoS 独立线程强杀）。"
  - title: 真能省事的开发者体验
    details: 原生单/多行 suggestion 一键提交修复、跨文件问题附可一键复制的 Prompt for AI agents、自动读取 Linked Issues 与 AGENTS.md / CLAUDE.md、支持 @bot pause / resume 与 Check 门禁。
---

<HomeOverview lang="zh" />
