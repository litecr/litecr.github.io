# 仓库级配置与规则

每个接入 LiteCR 的仓库都可以在默认分支（base branch）放置 `.github/review-bot.yml` 和 `AGENTS.md` / `CLAUDE.md`，在不改动 Worker 部署的前提下定制该仓库的审查策略与团队规范。

::: tip 防 Fork 篡改安全保证
LiteCR 始终从 PR 的 **base 分支提交** 读取 `.github/review-bot.yml`，绝不读取 PR head 分支中的改动，避免外部贡献者在 PR 中修改配置文件绕过审查。
:::

## `.github/review-bot.yml` 完整示例

```yaml
# 自动审查触发控制（草稿 PR 始终自动跳过）
auto_review:
  enabled: true
  base_branches: ["main", "release/*"]   # 仅自动审查合入这些目标分支的 PR
  ignore_labels: ["no-review", "wip"]    # 带有任意忽略标签时跳过自动审查
  labels: []                             # 非空时要求 PR 至少命中一个标签

# 路径过滤（按顺序匹配；以 `!` 开头时默认全选再排除）
path_filters:
  - "!**/package-lock.json"
  - "!**/pnpm-lock.yaml"
  - "!dist/**"
  - "!**/*.generated.*"

# 按路径生效的细粒度审查规则（仅在过滤后的 diff 命中对应路径时注入）
path_instructions:
  - path: "worker/src/**"
    instructions: "确认每个外部请求都经过鉴权与输入校验，不得在日志中打印 token 或私钥。"
  - path: ["migrations/**", "db/*.sql"]
    instructions: "检查数据库迁移是否向后兼容、支持零停机发布。"

# 可选：按仓库覆盖 Runner 默认的二次核查与画图策略
verify: all                              # all | blocking | off
diagram: auto                            # auto | always | off
```

## 自动读取 `AGENTS.md`、`CLAUDE.md` 与 `.github/review-bot.md`

在 Checkout Runner 上，LiteCR 会自动发现并遵循仓库中的工程与审查规范文件：

- 根目录及被修改文件父目录链上的 `AGENTS.md` / `CLAUDE.md`
- 专门针对 PR 审查的自由格式 Markdown 规范文件 `.github/review-bot.md`

## 自动上下文增强

无需额外配置，LiteCR 还会自动收集以下高价值上下文：

- **Linked Issues（关联 Issue）**：自动解析 PR 描述与提交里的 `Fixes #123` / `Closes #456` 等关联 Issue 内容，判断改动是否真正解决了需求（跨仓库 Issue 仅在来源仓库显式公开时读取，防止私有信息越权泄漏）。
- **PR 历史线程与上一轮发现**：跨 commit 追踪 `Previous findings`，避免重复提同一个已经讨论过或已修复的问题。

## PR 内按需启停

即使某个仓库开启了自动审查，也可以随时在具体 PR 里发评论临时控制：

- `@<你的-bot-slug> pause` — 暂停该 PR 的自动审查（同时取消队列中待执行的自动审查任务）
- `@<你的-bot-slug> resume` — 恢复该 PR 的自动审查
- `@<你的-bot-slug> review` — 立即对当前 HEAD 强制执行一次审查（即使处于暂停状态）
