# 交互式配置生成器

先一键创建预填全部权限的 GitHub App，再按你的托管拓扑与模型厂商生成可直接粘贴部署的 `worker/wrangler.jsonc`、Self-Hosted Docker 启动命令以及仓库级 `.github/review-bot.yml`。

<AppManifestCreator lang="zh" />

<ConfigGenerator lang="zh" />

## 后续步骤

- 将生成的 `worker/wrangler.jsonc` 放入 `worker/` 目录，运行 `npx wrangler deploy`。
- 按 [快速开始](/zh/guide/quick-start.md) 与 [Worker 配置参考](/zh/reference/worker.md) 上传对应 Secrets。
- 如果开启了 GitHub Actions 热池，前往 [免费托管与执行器](/zh/guide/hosting-and-providers.md#_1-github-actions-热池-缩容到-0-公开仓免费) 复制对应的 `.github/workflows/review.yml`。
