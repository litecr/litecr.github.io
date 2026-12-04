<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
}>();

const isZh = computed(() => props.lang === 'zh');

const copy = computed(() =>
  isZh.value
    ? {
        features: [
          {
            title: '免托管、零费用，而且天然更安全',
            details:
              '控制面跑在 Cloudflare Workers 免费层，执行面按需组合 Worker 直审、用完即毁的 GitHub Actions 热池或免公网 IP 免费容器 —— 省掉服务器账单的同时，零第三方 SaaS 经手、无暴露公网端口与常驻主机可被攻击。',
          },
          {
            title: '跟进式审查闭环 + 自动 Resolve',
            details:
              '吸收 AgentConnect 理念并做成完全无状态：跨轮追踪 Previous findings，开发者回复后在最新 HEAD 核实并自动 resolve thread，切换不同执行器也不丢上下文，自带 revision fence 防过时评论。',
          },
          {
            title: '私有仓原生的可视化 PR 架构图',
            details:
              '吸收 PRLens 理念并消除第三方图床风险：自动生成明/暗双主题 SVG 架构/数据流图，由 Worker 校验后原子提交到带归属标记的孤立分支，私有仓库也能安全直显。',
          },
          {
            title: 'BYOA + 跨家族对抗式 Verifier',
            details:
              '自带任意 AI 模型与 API，告别外部 CLI 绑架。一套 provider:model 语法通吃 Anthropic、OpenAI、Gemini 与任意 OpenAI 兼容网关；主审、二次核查、画图可跨厂商混搭，用独立只读模型专门证伪误报。',
          },
          {
            title: '纵深只读安全模型，代码零出边界',
            details:
              '零第三方 SaaS，App 私钥永不离开 Worker；runner 只拿单仓 1 小时 contents: read 令牌与 4 个纯 Node 只读工具（无 Shell、禁写、防 symlink 逃逸、正则 ReDoS 独立线程强杀）。',
          },
          {
            title: '真能省事的开发者体验',
            details:
              '原生单/多行 suggestion 一键提交修复、跨文件问题附可一键复制的 Prompt for AI agents、自动读取 Linked Issues 与 AGENTS.md / CLAUDE.md、支持 @bot pause / resume 与 Check 门禁。',
          },
        ],
        whyTitle: '为什么选择 LiteCR？',
        whySub:
          '对比闭源 SaaS 审查服务、一次性 GitHub Action 与单机工具，LiteCR 在零服务器成本、代码隐私与审查质量之间不做妥协。',
        cols: ['维度', 'LiteCR', 'SaaS Bot（CodeRabbit 等）', '一次性 Action（PR-Agent 等）', '单机工具（AgentConnect 等）'],
        rows: [
          ['基础设施成本', '免费起步（CF Worker + Actions Warm Pool / 免费 VM）', '按席位订阅收费', '仅消耗 Actions 分钟数', '需常驻个人电脑或付费 VPS'],
          ['代码与安全边界', '免托管无公网入口、零 SaaS 中转，仅连你自己选的模型 API', '源码与 diff 经第三方 SaaS 平台', '留在 GitHub 与模型 API', '需自行守护常驻主机与本地凭据'],
          ['模型选择（BYOA）', 'BYOA：自带任意模型 / API / 兼容网关，支持跨家族混搭', '黑盒路由，不可自带本地代理', '常绑定单一 CLI 或有限封装', '常绑定特定 Coding CLI'],
          ['跨轮记忆 & 自动 Resolve', '无状态跨 Provider 记忆，回复后核实并自动 resolve', '支持，但平台锁定', '通常无跨轮状态与自动 resolve', '依赖单机长期会话'],
          ['降误报机制', '独立只读对抗式 Verifier（可跨模型家族）', '黑盒过滤', '单次调用为主', '单次或同会话'],
          ['可视化 PR 架构图', '孤立分支 SVG，私有仓原生安全，零外部图床', 'Mermaid 简图或外链', '通常不含', '依赖外链或人工运行'],
          ['可靠性与调度', 'DO SQLite 账本 + 15 分钟对账 + Cascade 故障转移', '由 SaaS 托管', '丢 webhook 难自愈，冷启动慢', '机器离线即中断'],
        ],
        archTitle: '核心架构一览',
        archSub:
          '控制面与执行面解耦：Cloudflare Worker 负责验签、记账、对账与最小权限签发；执行面可在免费层自由组合或级联兜底。',
        archLinkText: '阅读完整架构与安全设计 →',
        archLinkHref: '/zh/guide/architecture.html',
        stepsTitle: '三步开始使用',
        steps: [
          {
            num: '01',
            title: '创建你的 GitHub App',
            desc: '配置最小权限与 4 个事件，将其安装到需要自动审查的仓库。',
            link: '/zh/guide/quick-start.html#_1-创建-github-app',
          },
          {
            num: '02',
            title: '部署 Cloudflare Worker',
            desc: '免费层跑起控制面与 SQLite Durable Object，App 私钥永不离开边缘节点。',
            link: '/zh/guide/quick-start.html#_2-部署-cloudflare-worker',
          },
          {
            num: '03',
            title: '选择免费执行层',
            desc: '从 Worker 直审、GitHub Actions Warm Pool、免费容器或 Cascade 组合中任选其一。',
            link: '/zh/guide/hosting-and-providers.html',
          },
        ],
        ctaPrimary: { text: '阅读完整指南', href: '/zh/guide/' },
        ctaSecondary: { text: '打开配置生成器', href: '/zh/tools/config-generator.html' },
        credits:
          '设计灵感致敬 AgentConnect（跟进式审查闭环与 Check 体验）、PRLens（可视化 PR 架构图）及现代 AI 代码审查社区实践，并针对无状态跨 Provider、私有仓安全与零成本自托管重新架构。',
      }
    : {
        features: [
          {
            title: 'Free-Tier Serverless — Cheaper & Safer',
            details:
              'Run the control plane on Cloudflare Workers Free and pair it with in-Worker reviews, ephemeral GitHub Actions Warm Pools, or an Always Free VM — zero server bills, no third-party SaaS, and no exposed inbound ports to maintain.',
          },
          {
            title: 'Follow-Up Loop & Auto-Resolve',
            details:
              'Inspired by AgentConnect and re-architected to be stateless across providers. Tracks previous findings across pushes, verifies author replies against the latest commit, updates native Check Runs, and auto-resolves settled threads.',
          },
          {
            title: 'Private-Repo Visual PR Diagrams',
            details:
              'Inspired by PRLens. Renders light and dark SVG architecture diagrams via @webfuse/archify and publishes them to a guarded orphan branch in your own repository — zero external image hosts, fully safe for private repos.',
          },
          {
            title: 'BYOA + Adversarial Verifier',
            details:
              'Bring Your Own AI with zero vendor or CLI lock-in. Use one provider:model syntax across Anthropic, OpenAI, Google Gemini, or any OpenAI-compatible gateway — and pair a second model family to disprove false positives.',
          },
          {
            title: 'Read-Only, Least-Privilege Security',
            details:
              'Your GitHub App private key never leaves the Worker. Runners receive 1-hour contents-read tokens and only 4 pure-Node worktree tools — no shell, no writes, symlink containment, and worker-isolated regex matching.',
          },
          {
            title: 'Built for Real Dev Workflows',
            details:
              'Ships multi-line committable GitHub suggestions, copy-ready Prompts for AI agents, linked issue context, base-branch .github/review-bot.yml rules, AGENTS.md/CLAUDE.md awareness, and @bot pause/resume controls.',
          },
        ],
        whyTitle: 'Why LiteCR?',
        whySub:
          'Compared to closed SaaS reviewers, one-shot GitHub Actions, and single-machine bots, LiteCR combines zero-cost hosting, strict code privacy, and high-signal multi-round review.',
        cols: ['Capability', 'LiteCR', 'SaaS Bots (CodeRabbit, etc.)', 'One-shot Actions', 'Local-only Tools'],
        rows: [
          ['Hosting cost', 'Free to start (CF Worker + Actions Warm Pool / free VM)', 'Per-seat monthly pricing', 'Actions minutes only', 'Always-on desktop or paid VPS'],
          ['Privacy & attack surface', 'Serverless & zero-SaaS; no open ports, talks only to your model API', 'Code & diffs sent to 3rd-party SaaS', 'Stays in GitHub + model API', 'Self-managed always-on host & local creds'],
          ['Model flexibility (BYOA)', 'BYOA: any provider, API key, or proxy; mix across stages', 'Opaque model routing', 'Often tied to one CLI or wrapper', 'Often tied to one coding CLI'],
          ['Follow-up & auto-resolve', 'Stateless cross-provider memory + auto-resolve threads', 'Supported, vendor-locked', 'Usually stateless per commit', 'Depends on local sticky session'],
          ['False-positive control', 'Independent read-only adversarial Verifier (cross-family)', 'Black-box heuristics', 'Single-pass review', 'Single session'],
          ['Visual PR diagrams', 'Orphan-branch SVGs, private-repo safe, no image host', 'Basic Mermaid or hosted URL', 'Usually none', 'External upload or manual'],
          ['Reliability & routing', 'SQLite DO ledger + 15-min reconcile + Cascade failover', 'SaaS-managed', 'Cold starts, missed webhooks', 'Stops when machine sleeps'],
        ],
        archTitle: 'How It Fits Together',
        archSub:
          'Control plane and compute plane are cleanly separated: Cloudflare Workers hold the ledger, reconciliation, and short-lived token minting, while compute scales across free tiers.',
        archLinkText: 'Read Architecture & Security →',
        archLinkHref: '/guide/architecture.html',
        stepsTitle: 'Up and Running in 3 Steps',
        steps: [
          {
            num: '01',
            title: 'Create a GitHub App',
            desc: 'Grant least-privilege permissions and install it on the repositories you want reviewed.',
            link: '/guide/quick-start.html#_1-create-a-github-app',
          },
          {
            num: '02',
            title: 'Deploy the Cloudflare Worker',
            desc: 'Run the durable control plane on Cloudflare Workers free tier; your private key never leaves it.',
            link: '/guide/quick-start.html#_2-deploy-the-cloudflare-worker',
          },
          {
            num: '03',
            title: 'Pick Your Free Compute Layer',
            desc: 'Start in-Worker, scale with a GitHub Actions Warm Pool, attach a free VM/devbox, or cascade all three.',
            link: '/guide/hosting-and-providers.html',
          },
        ],
        ctaPrimary: { text: 'Read the Guide', href: '/guide/' },
        ctaSecondary: { text: 'Open Config Generator', href: '/tools/config-generator.html' },
        credits:
          'Inspired by AgentConnect (follow-up review loops and check lifecycle), PRLens (visual PR understanding), and modern AI review workflows — re-architected from scratch for stateless cross-provider execution, private-repo safety, and $0 hosting.',
      }
);
</script>

<template>
  <div class="litecr-home-sections">
    <PRShowcase :lang="props.lang" />

    <!-- Core highlights grid -->
    <section class="lcr-section">
      <div class="lcr-features-grid">
        <div v-for="feat in copy.features" :key="feat.title" class="lcr-feature-card">
          <h3>{{ feat.title }}</h3>
          <p>{{ feat.details }}</p>
        </div>
      </div>
    </section>

    <!-- Why LiteCR comparison -->
    <section class="lcr-section">
      <h2>{{ copy.whyTitle }}</h2>
      <p class="lcr-lead">{{ copy.whySub }}</p>
      <div class="lcr-table-wrap">
        <table class="lcr-compare">
          <thead>
            <tr>
              <th v-for="(col, idx) in copy.cols" :key="col" :class="{ 'is-litecr': idx === 1 }">
                {{ col }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in copy.rows" :key="row[0]">
              <td class="lcr-dim">{{ row[0] }}</td>
              <td class="lcr-best">{{ row[1] }}</td>
              <td>{{ row[2] }}</td>
              <td>{{ row[3] }}</td>
              <td>{{ row[4] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Architecture overview -->
    <section class="lcr-section">
      <h2>{{ copy.archTitle }}</h2>
      <p class="lcr-lead">{{ copy.archSub }}</p>

      <div class="lcr-arch-card">
        <svg viewBox="0 0 880 260" class="lcr-arch-svg" role="img" :aria-label="copy.archTitle">
          <defs>
            <marker id="lcr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" class="lcr-arrow-fill" />
            </marker>
          </defs>

          <!-- GitHub PR -->
          <rect x="16" y="84" width="166" height="92" rx="10" class="lcr-box" />
          <text x="32" y="110" class="lcr-tag">GITHUB APP</text>
          <text x="32" y="134" class="lcr-title">Pull Request</text>
          <text x="32" y="156" class="lcr-sub">Webhook + Checks</text>

          <!-- Arrow 1 -->
          <path d="M 182 130 L 238 130" class="lcr-edge" marker-end="url(#lcr-arrow)" />

          <!-- Worker + DO -->
          <rect x="242" y="48" width="230" height="164" rx="12" class="lcr-box lcr-box-accent" />
          <text x="260" y="76" class="lcr-tag">CLOUDFLARE WORKER (FREE TIER)</text>
          <text x="260" y="102" class="lcr-title">Hub Durable Object</text>
          <text x="260" y="128" class="lcr-sub">• SQLite task ledger &amp; dedup</text>
          <text x="260" y="150" class="lcr-sub">• 15-min Cron reconciliation</text>
          <text x="260" y="172" class="lcr-sub">• Short-lived least-privilege tokens</text>
          <text x="260" y="194" class="lcr-sub">• Orphan-branch SVG publish</text>

          <!-- Arrows to providers -->
          <path d="M 472 86 C 510 86, 514 48, 550 48" class="lcr-edge" marker-end="url(#lcr-arrow)" />
          <path d="M 472 130 L 550 130" class="lcr-edge" marker-end="url(#lcr-arrow)" />
          <path d="M 472 174 C 510 174, 514 212, 550 212" class="lcr-edge" marker-end="url(#lcr-arrow)" />

          <!-- Provider 1: Self-Hosted / Free VM -->
          <rect x="554" y="16" width="310" height="64" rx="10" class="lcr-box" />
          <text x="572" y="40" class="lcr-tag">WEBSOCKET · NO PUBLIC IP</text>
          <text x="572" y="62" class="lcr-title">Self-Hosted / GCE e2-micro / Devbox</text>

          <!-- Provider 2: GitHub Actions Warm Pool -->
          <rect x="554" y="98" width="310" height="64" rx="10" class="lcr-box" />
          <text x="572" y="122" class="lcr-tag">SCALE-TO-ZERO · PUBLIC / PRIVATE SPLIT</text>
          <text x="572" y="144" class="lcr-title">GitHub Actions Warm Pool</text>

          <!-- Provider 3: In-Worker Direct Review -->
          <rect x="554" y="180" width="310" height="64" rx="10" class="lcr-box" />
          <text x="572" y="204" class="lcr-tag">ZERO INFRA FALLBACK · BYOA</text>
          <text x="572" y="226" class="lcr-title">In-Worker Direct Review</text>
        </svg>
        <div class="lcr-arch-footer">
          <a :href="copy.archLinkHref">{{ copy.archLinkText }}</a>
        </div>
      </div>
    </section>

    <!-- 3 Steps -->
    <section class="lcr-section">
      <h2>{{ copy.stepsTitle }}</h2>
      <div class="lcr-steps">
        <a v-for="step in copy.steps" :key="step.num" :href="step.link" class="lcr-step-card">
          <span class="lcr-step-num">{{ step.num }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.desc }}</p>
        </a>
      </div>

      <div class="lcr-bottom-cta">
        <a :href="copy.ctaPrimary.href" class="lcr-btn lcr-btn-primary">{{ copy.ctaPrimary.text }}</a>
        <a :href="copy.ctaSecondary.href" class="lcr-btn lcr-btn-secondary">{{ copy.ctaSecondary.text }}</a>
      </div>

      <p class="lcr-credits">{{ copy.credits }}</p>
    </section>
  </div>
</template>

<style scoped>
.litecr-home-sections {
  margin-top: 0;
}

.lcr-section {
  border-top: 1px solid var(--litecr-border);
  padding: 2.2rem 0 1.6rem;
}

.lcr-section h2 {
  font-size: 1.5rem;
  border-top: none;
  border-bottom: none;
  padding-top: 0;
  margin-top: 0;
  margin-bottom: 0.5rem;
}

.lcr-features-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.1rem;
}

.lcr-feature-card {
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  padding: 1.35rem 1.4rem;
}

.lcr-feature-card h3 {
  margin: 0 0 0.5rem;
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--vp-c-text, inherit);
}

.lcr-feature-card p {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.62;
  color: var(--litecr-muted);
}

.lcr-lead {
  color: var(--litecr-muted);
  margin-top: 0;
  margin-bottom: 1.4rem;
  max-width: 50rem;
  line-height: 1.65;
}

.lcr-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  background: var(--litecr-surface-alt);
}

.lcr-compare {
  width: 100%;
  border-collapse: collapse;
  margin: 0;
  font-size: 0.88rem;
}

.lcr-compare th,
.lcr-compare td {
  padding: 0.78rem 0.9rem;
  border-bottom: 1px solid var(--litecr-border);
  border-left: none;
  border-right: none;
  vertical-align: top;
  line-height: 1.5;
}

.lcr-compare tbody tr:last-child td {
  border-bottom: none;
}

.lcr-compare thead th {
  background: var(--litecr-surface);
  font-weight: 600;
  white-space: nowrap;
}

.lcr-compare th.is-litecr {
  color: var(--vp-c-accent);
  background: var(--vp-c-accent-soft);
}

.lcr-dim {
  font-weight: 600;
  white-space: nowrap;
}

.lcr-best {
  font-weight: 500;
  background: var(--vp-c-accent-soft);
}

.lcr-arch-card {
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  padding: 1.25rem 1.25rem 0.85rem;
}

.lcr-arch-svg {
  width: 100%;
  height: auto;
  display: block;
}

.lcr-box {
  fill: var(--litecr-surface-alt);
  stroke: var(--litecr-border);
  stroke-width: 1.5;
}

.lcr-box-accent {
  stroke: var(--vp-c-accent);
  stroke-width: 2;
}

.lcr-edge {
  fill: none;
  stroke: var(--vp-c-accent);
  stroke-width: 1.8;
}

.lcr-arrow-fill {
  fill: var(--vp-c-accent);
}

.lcr-tag {
  fill: var(--vp-c-accent);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  font-family: var(--font-family-code, ui-monospace, monospace);
}

.lcr-title {
  fill: var(--vp-c-text, currentColor);
  font-size: 14px;
  font-weight: 600;
}

.lcr-sub {
  fill: var(--litecr-muted);
  font-size: 11.5px;
}

.lcr-arch-footer {
  margin-top: 0.75rem;
  text-align: right;
  font-size: 0.9rem;
  font-weight: 500;
}

.lcr-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.15rem;
  margin-top: 1.2rem;
}

.lcr-step-card {
  display: block;
  text-decoration: none !important;
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  padding: 1.2rem 1.3rem;
  color: inherit;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.lcr-step-card:hover {
  border-color: var(--vp-c-accent);
  transform: translateY(-2px);
}

.lcr-step-num {
  display: inline-block;
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--vp-c-accent);
  background: var(--vp-c-accent-soft);
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  margin-bottom: 0.6rem;
}

.lcr-step-card h3 {
  margin: 0 0 0.4rem;
  font-size: 1.02rem;
  color: var(--vp-c-text, inherit);
}

.lcr-step-card p {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--litecr-muted);
}

.lcr-bottom-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 1.8rem;
}

.lcr-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.65rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none !important;
  transition: opacity 0.15s ease, border-color 0.15s ease;
}

.lcr-btn-primary {
  background: var(--vp-c-accent-bg);
  color: #ffffff !important;
}

.lcr-btn-primary:hover {
  opacity: 0.9;
}

.lcr-btn-secondary {
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  color: var(--vp-c-text, inherit) !important;
}

.lcr-btn-secondary:hover {
  border-color: var(--vp-c-accent);
}

.lcr-credits {
  margin-top: 1.8rem;
  font-size: 0.86rem;
  line-height: 1.65;
  color: var(--litecr-muted);
}

@media (max-width: 960px) {
  .lcr-features-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  .lcr-features-grid,
  .lcr-steps {
    grid-template-columns: 1fr;
  }
}
</style>
