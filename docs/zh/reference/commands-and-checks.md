# 命令、Check 与结论门禁

LiteCR 深度融入 GitHub PR 评论、Review Thread 与分支保护规则（Rulesets）。

## PR 评论命令

仓库内具备 **write** 及以上权限的成员可以在任意 PR 评论区输入：

| 命令 | 行为 |
|---|---|
| `@<bot-slug> review` | 回复 👀 表情并强制重新审查当前 `HEAD`（即使当前提交已审过或该 PR 已暂停自动审查） |
| `@<bot-slug> pause` | 取消该 PR 队列中待执行的自动审查，并暂停后续 push 的自动触发（无状态，标记写在 bot 评论中） |
| `@<bot-slug> resume` | 恢复该 PR 的自动审查 |

你也可以在 GitHub **Checks** 标签页里直接点击 `pr-review-bot` 的 **Re-run** 按钮，同样会触发权限校验与重新审查。

## 审查输出内容

每轮审查包含：

- **行内评论（Inline Comments）**：精确定位到 diff 变更行，区分阻塞级（`P1`/`P2`）与非阻塞建议（`P3`）。
  - 局部明确修复自动附带 GitHub 原生 **`suggestion` 代码块**（支持单行、同一 diff hunk 内多行替换以及整行删除，点一下直接提交）；
  - 跨文件或架构级问题附带折叠的 **`Prompt for AI agents`** 区块，一键复制给你的编程助手修复。
- **Previous findings 跨轮追踪**：后续 push 时逐条核对历史问题并标注 `fixed`、`still present` 或 `withdrawn`，绝不重复开同一个 thread。
- **Validation 说明**：写明主审与 Verifier 实际检查了哪些文件与改动范围。
- **零问题通过**：所有问题清零时，review 正文以 `No issues found for <sha7>.` 开头。

## Thread 跟进与自动 Resolve

当 PR 作者或拥有写权限的成员在 **bot 开启的 review thread** 里回复时：

1. Worker 收到 `pull_request_review_comment` 事件后，自动排入一个 `thread` 核实任务。
2. LiteCR 在 PR 最新 `HEAD` 上独立验证回复中提到的修复或解释（把回复当成待验证主张，而不是盲从指令）。
3. LiteCR 在该 thread 内回复核实结果（`Confirmed at <sha7>: …`、`Still present at <sha7>: …` 或补充说明），并在确认已解决或解释成立时**自动 resolve 该 thread**。

## `CHECK` 模式与合并门禁

在 Worker `vars` 中设置 `CHECK` 控制审查结论的严格程度：

| `CHECK` 取值 | Check Run（`pr-review-bot`） | PR Review 结论 | 适用场景 |
|---|---|---|---|
| `off` | 不创建 | `COMMENT` | 纯参考评论 |
| `info` *（默认）* | 零问题时 `success`，否则 `neutral` | `COMMENT` | 可视化展示进度，但不拦截合并 |
| `strict` | 有阻塞问题时 `failure`，否则 `success` | `COMMENT` | 在 GitHub Rulesets 里把 `pr-review-bot` 设为必过 Check |
| `full` | 同 `strict` | 有阻塞项发 `REQUEST_CHANGES`，否则发 `APPROVE` | 完整审批闭环（新 `APPROVE` 会自动解除之前的 `REQUEST_CHANGES`；非阻塞小建议仍保留在正文中） |

::: tip 自提 PR 自动降级
如果 GitHub 拒绝 `APPROVE` 或 `REQUEST_CHANGES`（例如 App 自己创建的 PR），LiteCR 会自动降级为 `COMMENT` 提交，同时完整保留所有行内评论。
:::
