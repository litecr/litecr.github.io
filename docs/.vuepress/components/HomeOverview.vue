<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
}>();

const isZh = computed(() => props.lang === 'zh');

const copy = computed(() =>
  isZh.value
    ? {
        highlights: [
          { metric: '$0', label: '免费起步部署', sub: 'CF Workers Free + Actions 热池' },
          { metric: 'BYOA', label: '自带任意模型 API', sub: 'Claude · GPT · Gemini · 兼容网关' },
          { metric: '100%', label: '自托管零 SaaS', sub: '代码与密钥永不经第三方平台' },
          { metric: 'A–D', label: '内置 PR 质量统计', sub: '复杂度、轮次与可解释评分' },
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
        deployTitle: '三步开始使用',
        deploySub:
          '先一键部署你自己的 Cloudflare Worker 控制面，再用下方 GitHub App Manifest 工具一键建好 App，最后在 /admin 调整策略与查看 PR 统计报表。',
        step1Title: '一键部署 Cloudflare Worker',
        step1Desc:
          '在你的 Cloudflare 免费账号中部署控制面、SQLite Durable Object 账本与内置 /admin 控制台，私钥与代码不经任何第三方。',
        step1CliText: '或使用 Wrangler CLI 部署 →',
        step1CliHref: '/zh/guide/quick-start.html#第-1-步-一键部署-cloudflare-worker',
        step2Title: '一键创建你的 GitHub App',
        step2Desc:
          '自动预填最小权限与 4 个 Webhook 事件，支持通过你的 Worker /setup 或浏览器直连 GitHub 生成。',
        step3Title: '在 /admin 可视化调配与分析',
        step3Desc:
          '通过 GitHub OAuth 登录内置 /admin，零重部署热切 Worker 直审、GitHub Actions 热池、自托管 Runner 或 Cascade，并实时查看 PR 质量统计与趋势。',
        step3LinkText: '查看 /admin 控制台与运维指南 →',
        step3LinkHref: '/zh/tools/operations.html',
        step3ActionNote: '只想先在单个仓库快速试用？也可以复制 15 行 GitHub Action workflow 直接开跑 →',
        step3ActionHref: '/zh/guide/quick-start.html',
        ctaPrimary: { text: '阅读完整指南', href: '/zh/guide/' },
        ctaSecondary: { text: '内置 /admin 控制台与运维', href: '/zh/tools/operations.html' },
        credits:
          '设计灵感致敬 AgentConnect（跟进式审查闭环与 Check 体验）、PRLens（可视化 PR 架构图）及现代 AI 代码审查社区实践，并针对无状态跨 Provider、私有仓安全与零成本自托管重新架构。',
      }
    : {
        highlights: [
          { metric: '$0', label: 'Free-Tier Hosting', sub: 'CF Workers Free + Actions Warm Pool' },
          { metric: 'BYOA', label: 'Bring Your Own AI', sub: 'Claude · GPT · Gemini · Any Gateway' },
          { metric: '100%', label: 'Zero-SaaS Self-Hosted', sub: 'Code & keys never touch 3rd-party SaaS' },
          { metric: 'A–D', label: 'Built-In PR Analytics', sub: 'Complexity, rounds & explainable grades' },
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
        deployTitle: 'Up and Running in 3 Steps',
        deploySub:
          'Deploy your own Cloudflare Worker control plane in one click, create a pre-configured GitHub App right below, and manage providers & PR analytics live from /admin.',
        step1Title: 'Deploy to Cloudflare Workers',
        step1Desc:
          'Launch the durable control plane, SQLite DO ledger, and built-in /admin panel on Cloudflare Workers Free tier — private keys never leave your edge worker.',
        step1CliText: 'Or deploy via Wrangler CLI →',
        step1CliHref: '/guide/quick-start.html#_1-deploy-the-cloudflare-worker',
        step2Title: 'Create Your GitHub App',
        step2Desc:
          'Pre-fills least-privilege permissions and all 4 webhook events via your Worker /setup page or direct GitHub App Manifest flow.',
        step3Title: 'Configure Live & Track PR Analytics in /admin',
        step3Desc:
          'Sign in with GitHub OAuth to switch between Worker, GitHub Actions Warm Pool, Self-Hosted runners, or Cascade with zero redeploys — and monitor PR complexity, rounds, and quality grades.',
        step3LinkText: 'Explore /admin Panel & Ops →',
        step3LinkHref: '/tools/operations.html',
        step3ActionNote: 'Just want to try on a single repository? You can also drop in our standalone GitHub Action workflow →',
        step3ActionHref: '/guide/quick-start.html',
        ctaPrimary: { text: 'Read the Guide', href: '/guide/' },
        ctaSecondary: { text: 'Worker /admin Panel & Ops', href: '/tools/operations.html' },
        credits:
          'Inspired by AgentConnect (follow-up review loops and check lifecycle), PRLens (visual PR understanding), and modern AI review workflows — re-architected from scratch for stateless cross-provider execution, private-repo safety, and $0 hosting.',
      }
);
</script>

<template>
  <div class="litecr-home-sections">
    <!-- CodeRabbit-inspired 1px Bento Proof Strip -->
    <section class="lcr-proof-strip" aria-label="Highlights">
      <div v-for="item in copy.highlights" :key="item.label" class="lcr-proof-cell">
        <div class="lcr-proof-metric">{{ item.metric }}</div>
        <div class="lcr-proof-label">{{ item.label }}</div>
        <div class="lcr-proof-sub">{{ item.sub }}</div>
      </div>
    </section>

    <!-- Quick Deploy: Deploy to Cloudflare + Create GitHub App right on homepage -->
    <section id="deploy" class="lcr-section lcr-deploy-section">
      <div class="lcr-section-eyebrow">01 · QUICK DEPLOY</div>
      <h2>{{ copy.deployTitle }}</h2>
      <p class="lcr-lead">{{ copy.deploySub }}</p>

      <div class="lcr-deploy-stack">
        <!-- Step 01: Deploy to Cloudflare -->
        <div class="lcr-deploy-card">
          <div class="lcr-deploy-info">
            <span class="lcr-step-num">01</span>
            <h3>{{ copy.step1Title }}</h3>
            <p>{{ copy.step1Desc }}</p>
          </div>
          <div class="lcr-deploy-action">
            <a
              href="https://deploy.workers.cloudflare.com/?url=https://github.com/litecr/litecr"
              target="_blank"
              rel="noopener noreferrer"
              class="lcr-cf-btn"
            >
              <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" />
            </a>
            <a :href="copy.step1CliHref" class="lcr-inline-link">{{ copy.step1CliText }}</a>
          </div>
        </div>

        <!-- Step 02: Create GitHub App (inline AppManifestCreator) -->
        <div class="lcr-deploy-block">
          <div class="lcr-block-head">
            <span class="lcr-step-num">02</span>
            <div>
              <h3>{{ copy.step2Title }}</h3>
              <p>{{ copy.step2Desc }}</p>
            </div>
          </div>
          <AppManifestCreator :lang="props.lang" class="lcr-home-manifest" />
        </div>

        <!-- Step 03: /admin -->
        <div class="lcr-deploy-card lcr-deploy-card-compact">
          <div class="lcr-deploy-info">
            <span class="lcr-step-num">03</span>
            <h3>{{ copy.step3Title }}</h3>
            <p>{{ copy.step3Desc }}</p>
          </div>
          <div class="lcr-deploy-action">
            <a :href="copy.step3LinkHref" class="lcr-btn lcr-btn-secondary">{{ copy.step3LinkText }}</a>
          </div>
        </div>

        <p class="lcr-alt-note">
          <a :href="copy.step3ActionHref">{{ copy.step3ActionNote }}</a>
        </p>
      </div>
    </section>

    <!-- Why LiteCR comparison -->
    <section class="lcr-section">
      <div class="lcr-section-eyebrow">02 · COMPARISON</div>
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
      <div class="lcr-section-eyebrow">03 · ARCHITECTURE</div>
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
  margin-top: 0.4rem;
}

.lcr-proof-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--litecr-surface);
  margin-bottom: 2.6rem;
}

.lcr-proof-cell {
  padding: 1.15rem 1.3rem;
  border-right: 1px solid var(--litecr-border);
}

.lcr-proof-cell:last-child {
  border-right: none;
}

.lcr-proof-metric {
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--litecr-ink);
  line-height: 1.2;
}

.lcr-proof-label {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--litecr-ink);
  margin-top: 0.28rem;
}

.lcr-proof-sub {
  font-size: 0.78rem;
  color: var(--litecr-muted);
  margin-top: 0.2rem;
  line-height: 1.45;
}

.lcr-section-eyebrow {
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--litecr-good);
  margin-bottom: 0.5rem;
}

.lcr-section {
  border-top: 1px solid var(--litecr-border);
  padding: 2.4rem 0 1.8rem;
}

.lcr-section h2 {
  font-size: 1.6rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  border-top: none;
  border-bottom: none;
  padding-top: 0;
  margin-top: 0;
  margin-bottom: 0.5rem;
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

.lcr-deploy-section {
  scroll-margin-top: 72px;
}

.lcr-deploy-stack {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  margin-top: 1.1rem;
}

.lcr-deploy-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 14px;
  padding: 1.25rem 1.4rem;
}

.lcr-deploy-info {
  flex: 1 1 320px;
}

.lcr-deploy-info h3,
.lcr-block-head h3 {
  margin: 0 0 0.35rem;
  font-size: 1.08rem;
  color: var(--litecr-ink);
}

.lcr-deploy-info p,
.lcr-block-head p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--litecr-muted);
}

.lcr-deploy-action {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  flex-shrink: 0;
}

.lcr-cf-btn {
  display: inline-flex;
  line-height: 0;
  border-radius: 8px;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.lcr-cf-btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.04);
}

.lcr-cf-btn img {
  height: 40px;
  width: auto;
  display: block;
}

.lcr-inline-link {
  font-size: 0.84rem;
  font-weight: 600;
}

.lcr-deploy-block {
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 14px;
  padding: 1.25rem 1.4rem;
}

.lcr-block-head {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.95rem;
}

.lcr-block-head .lcr-step-num {
  margin-bottom: 0;
  margin-top: 0.1rem;
  flex-shrink: 0;
}

.lcr-home-manifest {
  margin: 0 !important;
}

.lcr-alt-note {
  margin: 0.1rem 0 0;
  font-size: 0.88rem;
  color: var(--litecr-muted);
}

.lcr-alt-note a {
  font-weight: 500;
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
  margin-bottom: 0.55rem;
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

@media (max-width: 780px) {
  .lcr-proof-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lcr-proof-cell:nth-child(2n) {
    border-right: none;
  }

  .lcr-proof-cell:nth-child(-n + 2) {
    border-bottom: 1px solid var(--litecr-border);
  }

  .lcr-deploy-card {
    padding: 1.05rem 1.1rem;
  }

  .lcr-deploy-block {
    padding: 1.05rem 1.1rem;
  }
}
</style>
