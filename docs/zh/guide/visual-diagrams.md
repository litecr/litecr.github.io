# 可视化 PR 架构图

面对动辄改十几个文件、跨控制面与数据面的中大型 PR，纯文字摘要很难在 10 秒内看懂“改了哪里、数据怎么流”。

受 **[PRLens](https://github.com/prlens)** 启发，LiteCR 在审查阶段会自动为值得画图的 PR 生成**明/暗双主题架构/数据流 SVG**，并以单条置顶（sticky）评论展示在 PR 中——但采用了**私有仓原生安全、零第三方图床**的发布机制。

## 为什么不传第三方图床？

直接把 PR 图传到外部图床或 Mermaid 公开渲染服务，会面临两个硬伤：
1. 私有仓库的模块名、表结构、调用关系会泄漏给第三方服务；
2. 第三方链接失效、防盗链或被 CSP 拦截会导致 PR 页面裂图。

**LiteCR 的做法（零外部依赖、零私有泄漏）：**

1. **只读 runner 提取结构化图谱**：runner 上的模型只输出受严格 Schema 校验的 JSON 节点/连线数据（可选用便宜快速的 `REVIEW_DIAGRAM_MODEL`），并由本地确定性渲染器生成浅色（`light.svg`）与深色（`dark.svg`）两份纯净 SVG。
2. **Runner 始终保持只读**：runner 绝不执行 `git push`，而是把校验后的 SVG 随任务结果回传给 Cloudflare Worker。
3. **Worker 原子写入受保护的孤立分支**：Worker 使用内存中的短时权限，把 SVG 原子提交到专属孤立分支（默认 `pr-review-bot-assets`），并在提交前严格校验：
   - 绝不触碰仓库默认分支；
   - 若目标分支已存在，必须包含根级归属标记文件 `.pr-review-bot-assets`，防止误写业务分支；
   - 对 SVG 做安全消毒，拦截 `<script>`、事件处理器与外部引用。
4. **GitHub 原生 `<picture>` 主题自适应**：Worker 在 PR 中维护单条 sticky 评论，通过 GitHub 支持的 `prefers-color-scheme` `<picture>` 标签自动随用户 GitHub 浅色/深色模式切换清晰 SVG，私有仓库同样由 GitHub 原生鉴权渲染。

## 如何开启

需要同时开启控制面存储权限与执行器画图开关：

1. **Cloudflare Worker（`worker/wrangler.jsonc`）**：
   ```jsonc
   "DIAGRAMS": "on",
   "DIAGRAM_BRANCH": "pr-review-bot-assets"
   ```
2. **Checkout Runner 环境变量**：
   ```bash
   REVIEW_DIAGRAM=auto           # off | auto | always
   REVIEW_DIAGRAM_MODEL=google:gemini-2.5-flash  # 可选：指定专用画图模型
   ```
3. **仓库级微调（`.github/review-bot.yml`）**：
   单个仓库可通过 `diagram: off | auto | always` 覆盖默认策略（例如在纯文档仓库关闭画图）。

::: tip 失败绝对隔离
画图阶段有独立超时预算（`REVIEW_DIAGRAM_TIMEOUT_MS`）。无论是模型跳过简单改动、JSON 校验未过，还是网络抖动，都绝不会阻塞或拖垮主审查流程。
:::
