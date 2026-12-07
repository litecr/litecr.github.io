<script setup lang="ts">
import { computed, ref } from 'vue';
import HeroAnalyticsPreview from './HeroAnalyticsPreview.vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
  hero?: boolean;
}>();

const isZh = computed(() => props.lang === 'zh');
const activeTab = ref<'comments' | 'approved' | 'diagram' | 'flow' | 'analytics'>('comments');
const promptOpen = ref(false);
const copiedPrompt = ref(false);

const sampleAgentPrompt = `Fix the warm-pool idle cap in runner/pool.ts (line 89):
- Compute effective maxRuntimeSec using Math.max(0, jobLimitSec - reviewTimeoutSec) so late-claimed reviews are never killed mid-run.
- Exit the idle polling loop cleanly when remaining budget is below one review window.
- Add unit tests in test/pool.test.ts covering boundary remaining budgets.`;

function splitCode(text: string): Array<{ code: boolean; text: string }> {
  const parts: Array<{ code: boolean; text: string }> = [];
  const regex = /`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ code: false, text: text.slice(lastIndex, match.index) });
    }
    parts.push({ code: true, text: match[1] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ code: false, text: text.slice(lastIndex) });
  }
  return parts;
}

async function copyAgentPrompt() {
  try {
    await navigator.clipboard.writeText(sampleAgentPrompt);
    copiedPrompt.value = true;
    setTimeout(() => (copiedPrompt.value = false), 1800);
  } catch {
    copiedPrompt.value = false;
  }
}

const copy = computed(() =>
  isZh.value
    ? {
        tabs: [
          { id: 'comments' as const, label: '行内评论', badge: 'P1–P3', badgeClass: 'b-p1' },
          { id: 'approved' as const, label: '跟进闭环', badge: 'OK', badgeClass: 'b-ok' },
          { id: 'diagram' as const, label: '架构图', badge: 'SVG', badgeClass: 'b-svg' },
          { id: 'flow' as const, label: '流程图', badge: 'FLOW', badgeClass: 'b-flow' },
          { id: 'analytics' as const, label: 'PR 统计', badge: 'A–D', badgeClass: 'b-metrics' },
        ],
        analyticsMeta: 'LiteCR / admin · Analytics 看板',
        analyticsState: '实时指标',
        prMeta: 'litecr/litecr #24 · feat: actions warm pool & visibility routing',
        p1Title: '未知仓库可见性不应命中 public 执行器（fail-open 风险）',
        p1Body:
          '当旧任务记录缺少 `repo_private` 字段时，`!task.repo_private` 会把未知可见性当成公开仓，导致私有 PR 被派发到公开 Actions 池并暴露日志。应显式要求 `task.repo_private === 0`。',
        suggestionLabel: 'Suggested change',
        applyBtn: 'Commit suggestion',
        p2Title: '热池空闲回收未扣减单次审查超时预算',
        p2Body:
          '如果 `maxRuntimeSec` 设到接近 GitHub Actions 的作业上限，尾部才领到的长审查可能被强杀。建议用 `jobLimit - reviewTimeout` 自动封顶。',
        promptSummary: '🤖 Prompt for AI agents',
        copyBtn: '复制 Prompt',
        copiedBtn: '已复制 ✓',
        p3Title: '合并重复的可见性归一化逻辑',
        p3Body:
          '`providers.ts` 与 `hub.ts` 各做了一次可见性字符串校验，可抽到 `normalizeVisibility()` 共用，减少后续改漏。',
        threadAuthor: 'stkevintan',
        threadReply: '已在 `f33d849` 改为显式判断 `repo_private === 0`，并补了 fail-closed 单测。',
        botReply:
          '已在最新提交 `f33d849` 核实：`matchesVisibility()` 现在严格要求 `repo_private === 0` 才匹配 `public`，新增单测覆盖了 `undefined` 与私有仓场景。',
        resolvedBanner: 'litecr-bot resolved this conversation',
        approvedBadge: 'Approved',
        approvedMeta: 'reviewed commit f33d849 · 刚刚',
        approvedLead: 'No issues found for f33d849.',
        approvedSummary:
          '本轮修复已解决全部 3 项历史问题：可见性路由现为严格 fail-closed，热池上限已扣减审查超时窗口，工具函数也已统一。',
        prevHeading: 'Previous findings',
        prevItems: [
          { ref: 'worker/src/providers.ts:44', status: 'fixed', note: '显式要求 repo_private === 0，未知可见性回落私有通道' },
          { ref: 'runner/pool.ts:89', status: 'fixed', note: '按 reviewTimeout 自动封顶 maxRuntimeSec' },
          { ref: 'worker/src/hub.ts:112', status: 'fixed', note: '抽离公共 normalizeVisibility()' },
        ],
        checkTitle: 'pr-review-bot — All checks have passed',
        checkMeta: '0 blocking · 0 unresolved threads · Ready to merge',
        diagramMeta: 'commented · 自动随本页亮/暗主题切换',
        diagramCaption:
          '真实由 LiteCR 在 PR #24 生成的明/暗双主题架构 SVG（经 Worker 校验后原子提交到本仓库受保护孤立分支 `pr-review-bot-assets`，零第三方图床，私有仓库原生安全）。',
        flowCaption:
          '同一 PR #24 由 LiteCR 自动生成的明/暗双主题时序流程图（展示 Actions Warm Pool 从启动、WebSocket 建连、领取任务到超时回收的完整生命周期）。',
        openFull: '新标签查看原图 ↗',
      }
    : {
        tabs: [
          { id: 'comments' as const, label: 'Inline', badge: 'P1–P3', badgeClass: 'b-p1' },
          { id: 'approved' as const, label: 'Follow-Up', badge: 'OK', badgeClass: 'b-ok' },
          { id: 'diagram' as const, label: 'Diagram', badge: 'SVG', badgeClass: 'b-svg' },
          { id: 'flow' as const, label: 'Flow', badge: 'SEQ', badgeClass: 'b-flow' },
          { id: 'analytics' as const, label: 'Analytics', badge: 'A–D', badgeClass: 'b-metrics' },
        ],
        analyticsMeta: 'LiteCR / admin · Analytics',
        analyticsState: 'Live Metrics',
        prMeta: 'litecr/litecr #24 · feat: actions warm pool & visibility routing',
        p1Title: 'Unknown repo visibility falls through to public runners (fail-open)',
        p1Body:
          'When an older task record omits `repo_private`, `!task.repo_private` treats unknown visibility as public and could route a private PR to a public Actions pool. Require `task.repo_private === 0` explicitly.',
        suggestionLabel: 'Suggested change',
        applyBtn: 'Commit suggestion',
        p2Title: 'Warm-pool max runtime does not reserve review timeout headroom',
        p2Body:
          'If `maxRuntimeSec` sits close to the Actions job cap, a late-claimed review can be killed mid-flight. Automatically cap it by subtracting `REVIEW_TIMEOUT_MS`.',
        promptSummary: '🤖 Prompt for AI agents',
        copyBtn: 'Copy prompt',
        copiedBtn: 'Copied ✓',
        p3Title: 'Deduplicate visibility normalization helper',
        p3Body:
          'Both `providers.ts` and `hub.ts` validate visibility strings separately — share one `normalizeVisibility()` helper to keep behavior in sync.',
        threadAuthor: 'stkevintan',
        threadReply: 'Updated in `f33d849` to check `repo_private === 0` explicitly and added a fail-closed unit test.',
        botReply:
          'Verified on `f33d849`: `matchesVisibility()` now strictly requires `repo_private === 0` for `public` pools, with unit coverage for `undefined` and private repos.',
        resolvedBanner: 'litecr-bot resolved this conversation',
        approvedBadge: 'Approved',
        approvedMeta: 'reviewed commit f33d849 · just now',
        approvedLead: 'No issues found for f33d849.',
        approvedSummary:
          'This round resolves all 3 earlier findings: visibility routing is strictly fail-closed, warm-pool runtime reserves timeout headroom, and helper logic is unified.',
        prevHeading: 'Previous findings',
        prevItems: [
          { ref: 'worker/src/providers.ts:44', status: 'fixed', note: 'Requires repo_private === 0; unknown visibility fails closed' },
          { ref: 'runner/pool.ts:89', status: 'fixed', note: 'Caps maxRuntimeSec below job timeout minus review budget' },
          { ref: 'worker/src/hub.ts:112', status: 'fixed', note: 'Unified via shared normalizeVisibility()' },
        ],
        checkTitle: 'pr-review-bot — All checks have passed',
        checkMeta: '0 blocking · 0 unresolved threads · Ready to merge',
        diagramMeta: 'commented · adapts automatically to light/dark theme',
        diagramCaption:
          'Genuine light/dark architecture SVG generated by LiteCR on PR #24 — validated by the Worker and committed to the guarded orphan branch `pr-review-bot-assets` with zero external image hosts.',
        flowCaption:
          'Genuine light/dark sequence flow SVG generated by LiteCR on the same PR #24 — tracing the Actions warm pool from dispatch and WebSocket registration to task execution and idle shutdown.',
        openFull: 'Open full SVG ↗',
      }
);
</script>

<template>
  <section class="lcr-showcase-section" :class="{ 'is-hero': props.hero }">
    <div class="lcr-showcase-tabs">
      <div class="lcr-tab-bar" role="tablist">
        <button
          v-for="t in copy.tabs"
          :key="t.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === t.id"
          class="lcr-tab"
          :class="{ active: activeTab === t.id }"
          @click="activeTab = t.id"
        >
          <span>{{ t.label }}</span>
          <span class="lcr-tab-badge" :class="t.badgeClass">{{ t.badge }}</span>
        </button>
      </div>
    </div>

    <!-- GitHub-styled frame -->
    <div class="gh-frame">
      <div class="gh-topbar">
        <span class="gh-dots" aria-hidden="true"><i class="d-r" /><i class="d-y" /><i class="d-g" /></span>
        <span class="gh-pr-title">{{ activeTab === 'analytics' ? copy.analyticsMeta : copy.prMeta }}</span>
        <span v-if="activeTab === 'comments'" class="gh-state gh-state-changes">Changes requested</span>
        <span v-else-if="activeTab === 'approved'" class="gh-state gh-state-approved">Approved</span>
        <span v-else-if="activeTab === 'diagram'" class="gh-state gh-state-diagram">Sticky Diagram</span>
        <span v-else-if="activeTab === 'flow'" class="gh-state gh-state-flow">Sequence Flow</span>
        <span v-else class="gh-state gh-state-metrics">{{ copy.analyticsState }}</span>
      </div>

      <!-- TAB 1: Inline Comments (P1 / P2 / P3) -->
      <div v-if="activeTab === 'comments'" class="gh-body">
        <!-- P1 Blocking with Diff + Committable Suggestion -->
        <div class="gh-file-card">
          <div class="gh-file-header">
            <code>worker/src/providers.ts</code>
            <span class="gh-line-range">Lines 42 to 48</span>
          </div>
          <div class="gh-diff">
            <div class="gh-diff-line ctx"><span class="ln">43</span><span class="code">function matchesVisibility(provider: Provider, task: Task): boolean {</span></div>
            <div class="gh-diff-line add"><span class="ln">44</span><span class="code">+  if (provider.visibility === 'public') return !task.repo_private;</span></div>
            <div class="gh-diff-line ctx"><span class="ln">45</span><span class="code">   if (provider.visibility === 'private') return task.repo_private !== 0;</span></div>
          </div>

          <div class="gh-comment">
            <div class="gh-comment-head">
              <span class="gh-avatar">L</span>
              <strong>litecr-bot</strong>
              <span class="gh-bot-tag">bot</span>
              <span class="sev-pill sev-p1">P1 · Blocking</span>
              <span class="gh-verified">✓ Verified</span>
            </div>
            <div class="gh-comment-content">
              <p class="gh-finding-title"><strong>[P1] {{ copy.p1Title }}</strong></p>
              <p class="gh-finding-text">
                <template v-for="(seg, idx) in splitCode(copy.p1Body)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>

              <div class="gh-suggestion">
                <div class="gh-suggestion-bar">
                  <span>{{ copy.suggestionLabel }}</span>
                  <span class="gh-apply-pill">{{ copy.applyBtn }}</span>
                </div>
                <div class="gh-diff compact">
                  <div class="gh-diff-line del"><span class="ln">44</span><span class="code">-  if (provider.visibility === 'public') return !task.repo_private;</span></div>
                  <div class="gh-diff-line add"><span class="ln">44</span><span class="code">+  if (provider.visibility === 'public') return task.repo_private === 0;</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- P2 + P3 Grid -->
        <div class="gh-secondary-grid">
          <!-- P2 with collapsible Prompt for AI agents -->
          <div class="gh-comment gh-card">
            <div class="gh-comment-head">
              <span class="gh-avatar">L</span>
              <strong>litecr-bot</strong>
              <span class="gh-bot-tag">bot</span>
              <span class="sev-pill sev-p2">P2 · Edge case</span>
            </div>
            <div class="gh-comment-content">
              <div class="gh-mini-path"><code>runner/pool.ts:89</code></div>
              <p class="gh-finding-title"><strong>[P2] {{ copy.p2Title }}</strong></p>
              <p class="gh-finding-text">
                <template v-for="(seg, idx) in splitCode(copy.p2Body)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>

              <div class="gh-agent-details">
                <button type="button" class="gh-agent-toggle" @click="promptOpen = !promptOpen">
                  <span>{{ promptOpen ? '▾' : '▸' }} {{ copy.promptSummary }}</span>
                  <span class="gh-copy-mini" @click.stop="copyAgentPrompt">
                    {{ copiedPrompt ? copy.copiedBtn : copy.copyBtn }}
                  </span>
                </button>
                <pre v-if="promptOpen" class="gh-agent-pre"><code>{{ sampleAgentPrompt }}</code></pre>
              </div>
            </div>
          </div>

          <!-- P3 Minor note -->
          <div class="gh-comment gh-card">
            <div class="gh-comment-head">
              <span class="gh-avatar">L</span>
              <strong>litecr-bot</strong>
              <span class="gh-bot-tag">bot</span>
              <span class="sev-pill sev-p3">P3 · Minor</span>
            </div>
            <div class="gh-comment-content">
              <div class="gh-mini-path"><code>worker/src/hub.ts:112</code></div>
              <p class="gh-finding-title"><strong>[P3] {{ copy.p3Title }}</strong></p>
              <p class="gh-finding-text">
                <template v-for="(seg, idx) in splitCode(copy.p3Body)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: Follow-Up Loop & APPROVED -->
      <div v-else-if="activeTab === 'approved'" class="gh-body">
        <!-- Thread reply + auto-resolve -->
        <div class="gh-thread-card">
          <div class="gh-thread-row">
            <span class="gh-avatar gh-avatar-user">S</span>
            <div class="gh-thread-text">
              <strong>{{ copy.threadAuthor }}</strong>
              <p>
                <template v-for="(seg, idx) in splitCode(copy.threadReply)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>
          <div class="gh-thread-row">
            <span class="gh-avatar">L</span>
            <div class="gh-thread-text">
              <strong>litecr-bot</strong> <span class="gh-bot-tag">bot</span>
              <p>
                <template v-for="(seg, idx) in splitCode(copy.botReply)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </div>
          <div class="gh-resolved-bar">
            <span class="gh-check-dot">✓</span>
            <span>{{ copy.resolvedBanner }}</span>
          </div>
        </div>

        <!-- APPROVED Review Card -->
        <div class="gh-approved-card">
          <div class="gh-approved-head">
            <span class="gh-avatar">L</span>
            <strong>litecr-bot</strong>
            <span class="gh-bot-tag">bot</span>
            <span class="gh-approved-pill">✓ {{ copy.approvedBadge }}</span>
            <span class="gh-muted-meta">{{ copy.approvedMeta }}</span>
          </div>
          <div class="gh-comment-content">
            <p class="gh-approved-lead"><code>{{ copy.approvedLead }}</code></p>
            <p class="gh-finding-text">{{ copy.approvedSummary }}</p>
            <div class="gh-prev-block">
              <div class="gh-prev-title">{{ copy.prevHeading }}</div>
              <ul>
                <li v-for="item in copy.prevItems" :key="item.ref">
                  <code>{{ item.ref }}</code>
                  <span class="gh-fixed-pill">{{ item.status }}</span>
                  <span>— {{ item.note }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Passing Check Run -->
        <div class="gh-check-box">
          <span class="gh-check-pass">✓</span>
          <div>
            <strong>{{ copy.checkTitle }}</strong>
            <div class="gh-muted-meta">{{ copy.checkMeta }}</div>
          </div>
        </div>
      </div>

      <!-- TAB 3: Real Archify PR Architecture Diagram (Light + Dark SVG) -->
      <div v-else-if="activeTab === 'diagram'" class="gh-body">
        <div class="gh-diagram-card">
          <div class="gh-comment-head">
            <span class="gh-avatar">L</span>
            <strong>litecr-bot</strong>
            <span class="gh-bot-tag">bot</span>
            <span class="gh-muted-meta">{{ copy.diagramMeta }}</span>
            <a href="/showcase/pr-diagram-light.svg" target="_blank" rel="noopener" class="gh-open-svg only-light">
              {{ copy.openFull }}
            </a>
            <a href="/showcase/pr-diagram-dark.svg" target="_blank" rel="noopener" class="gh-open-svg only-dark">
              {{ copy.openFull }}
            </a>
          </div>
          <div class="gh-diagram-canvas">
            <img
              src="/showcase/pr-diagram-light.svg"
              alt="LiteCR generated PR architecture diagram (light theme)"
              class="gh-diagram-img only-light"
              loading="lazy"
            />
            <img
              src="/showcase/pr-diagram-dark.svg"
              alt="LiteCR generated PR architecture diagram (dark theme)"
              class="gh-diagram-img only-dark"
              loading="lazy"
            />
          </div>
          <div class="gh-diagram-foot">
            <template v-for="(seg, idx) in splitCode(copy.diagramCaption)" :key="idx">
              <code v-if="seg.code">{{ seg.text }}</code>
              <template v-else>{{ seg.text }}</template>
            </template>
          </div>
        </div>
      </div>

      <!-- TAB 4: Real Archify PR Sequence Flow Diagram (Light + Dark SVG) -->
      <div v-else-if="activeTab === 'flow'" class="gh-body">
        <div class="gh-diagram-card">
          <div class="gh-comment-head">
            <span class="gh-avatar">L</span>
            <strong>litecr-bot</strong>
            <span class="gh-bot-tag">bot</span>
            <span class="gh-muted-meta">{{ copy.diagramMeta }}</span>
            <a href="/showcase/pr-flow-light.svg" target="_blank" rel="noopener" class="gh-open-svg only-light">
              {{ copy.openFull }}
            </a>
            <a href="/showcase/pr-flow-dark.svg" target="_blank" rel="noopener" class="gh-open-svg only-dark">
              {{ copy.openFull }}
            </a>
          </div>
          <div class="gh-diagram-canvas">
            <img
              src="/showcase/pr-flow-light.svg"
              alt="LiteCR generated PR sequence flow diagram (light theme)"
              class="gh-diagram-img only-light"
              loading="lazy"
            />
            <img
              src="/showcase/pr-flow-dark.svg"
              alt="LiteCR generated PR sequence flow diagram (dark theme)"
              class="gh-diagram-img only-dark"
              loading="lazy"
            />
          </div>
          <div class="gh-diagram-foot">
            <template v-for="(seg, idx) in splitCode(copy.flowCaption)" :key="idx">
              <code v-if="seg.code">{{ seg.text }}</code>
              <template v-else>{{ seg.text }}</template>
            </template>
          </div>
        </div>
      </div>

      <!-- TAB 5: PR Review Analytics Dashboard -->
      <div v-else class="gh-body gh-body-analytics">
        <HeroAnalyticsPreview :lang="props.lang" embedded />
      </div>
    </div>
  </section>
</template>

<style scoped>
.lcr-showcase-section {
  padding: 0 0 2.4rem;
}

.lcr-showcase-tabs {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 0.9rem;
}

.lcr-tab-bar {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  padding: 0.3rem;
  border-radius: 10px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
}

.lcr-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: 1px solid transparent;
  background: transparent;
  color: var(--litecr-muted);
  font-size: 0.86rem;
  font-weight: 600;
  padding: 0.42rem 0.78rem;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.lcr-tab:hover {
  color: var(--vp-c-text-1, inherit);
}

.lcr-tab.active {
  background: var(--litecr-surface-alt);
  border-color: var(--litecr-border);
  color: var(--vp-c-text-1, inherit);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.lcr-tab-badge {
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.1rem 0.42rem;
  border-radius: 999px;
}

.b-p1 {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}
[data-theme='dark'] .b-p1 {
  color: #f87171;
}

.b-ok {
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}
[data-theme='dark'] .b-ok {
  color: #34d399;
}

.b-svg {
  background: rgba(6, 182, 212, 0.15);
  color: #0891b2;
}
[data-theme='dark'] .b-svg {
  color: #22d3ee;
}

.b-flow {
  background: rgba(139, 92, 246, 0.15);
  color: #7c3aed;
}
[data-theme='dark'] .b-flow {
  color: #a78bfa;
}

.b-metrics {
  background: rgba(16, 185, 129, 0.15);
  color: #047857;
}
[data-theme='dark'] .b-metrics {
  color: #34d399;
}

/* GitHub-like preview frame */
.gh-frame {
  border: 1px solid var(--litecr-border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--litecr-surface);
}

.gh-topbar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1rem;
  border-bottom: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  font-size: 0.84rem;
}

.gh-dots {
  display: inline-flex;
  gap: 5px;
}

.gh-dots i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--litecr-border);
  display: block;
}

.gh-dots i.d-r { background: #f87171; }
.gh-dots i.d-y { background: #fbbf24; }
.gh-dots i.d-g { background: #34d399; }

.gh-pr-title {
  font-family: var(--font-family-code, ui-monospace, monospace);
  color: var(--litecr-muted);
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gh-state {
  margin-left: auto;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  white-space: nowrap;
}

.gh-state-changes {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}
[data-theme='dark'] .gh-state-changes {
  color: #f87171;
}

.gh-state-approved {
  background: rgba(16, 185, 129, 0.16);
  color: #059669;
}
[data-theme='dark'] .gh-state-approved {
  color: #34d399;
}

.gh-state-diagram {
  background: rgba(6, 182, 212, 0.16);
  color: #0891b2;
}
[data-theme='dark'] .gh-state-diagram {
  color: #22d3ee;
}

.gh-state-flow {
  background: rgba(139, 92, 246, 0.16);
  color: #7c3aed;
}
[data-theme='dark'] .gh-state-flow {
  color: #a78bfa;
}

.gh-state-metrics {
  background: rgba(8, 145, 178, 0.15);
  color: #0891b2;
}
[data-theme='dark'] .gh-state-metrics {
  color: #22d3ee;
}

.gh-body {
  padding: 1rem 1.1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.gh-file-card,
.gh-card,
.gh-thread-card,
.gh-approved-card,
.gh-diagram-card {
  border: 1px solid var(--litecr-border);
  border-radius: 10px;
  background: var(--litecr-surface-alt);
  overflow: hidden;
}

.gh-file-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.48rem 0.85rem;
  border-bottom: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  font-size: 0.8rem;
}

.gh-line-range {
  color: var(--litecr-muted);
  font-size: 0.75rem;
}

.gh-diff {
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.78rem;
  line-height: 1.55;
  overflow-x: auto;
  border-bottom: 1px solid var(--litecr-border);
}

.gh-diff.compact {
  border-bottom: none;
}

.gh-diff-line {
  display: flex;
  padding: 0.1rem 0.75rem;
  white-space: pre;
}

.gh-diff-line .ln {
  width: 2.2rem;
  flex-shrink: 0;
  color: var(--litecr-muted);
  user-select: none;
}

.gh-diff-line.add {
  background: rgba(16, 185, 129, 0.13);
}

.gh-diff-line.del {
  background: rgba(239, 68, 68, 0.13);
}

.gh-comment-head,
.gh-approved-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.85rem;
  border-bottom: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  font-size: 0.82rem;
}

.gh-avatar {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(135deg, #06b6d4, #10b981);
  color: #fff;
  font-weight: 800;
  font-size: 0.74rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gh-avatar-user {
  background: #64748b;
  border-radius: 50%;
}

.gh-bot-tag {
  font-size: 0.68rem;
  padding: 0.05rem 0.36rem;
  border-radius: 999px;
  border: 1px solid var(--litecr-border);
  color: var(--litecr-muted);
}

.sev-pill {
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.12rem 0.48rem;
  border-radius: 999px;
}

.sev-p1 {
  background: rgba(239, 68, 68, 0.15);
  color: #dc2626;
}
[data-theme='dark'] .sev-p1 {
  color: #f87171;
}

.sev-p2 {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}
[data-theme='dark'] .sev-p2 {
  color: #fbbf24;
}

.sev-p3 {
  background: rgba(6, 182, 212, 0.15);
  color: #0e7490;
}
[data-theme='dark'] .sev-p3 {
  color: #22d3ee;
}

.gh-verified {
  margin-left: auto;
  font-size: 0.74rem;
  font-weight: 600;
  color: #059669;
}
[data-theme='dark'] .gh-verified {
  color: #34d399;
}

.gh-comment-content {
  padding: 0.78rem 0.9rem 0.85rem;
  font-size: 0.88rem;
}

.gh-mini-path {
  margin-bottom: 0.35rem;
  font-size: 0.76rem;
}

.gh-finding-title {
  margin: 0 0 0.35rem;
  line-height: 1.45;
}

.gh-finding-text {
  margin: 0;
  color: var(--litecr-muted);
  line-height: 1.58;
  font-size: 0.85rem;
}

.gh-suggestion {
  margin-top: 0.75rem;
  border: 1px solid var(--litecr-border);
  border-radius: 8px;
  overflow: hidden;
}

.gh-suggestion-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.38rem 0.75rem;
  background: var(--litecr-surface);
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.76rem;
  color: var(--litecr-muted);
}

.gh-apply-pill {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.16rem 0.55rem;
  border-radius: 6px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  color: var(--vp-c-text-1, inherit);
}

.gh-secondary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.gh-agent-details {
  margin-top: 0.7rem;
  border: 1px solid var(--litecr-border);
  border-radius: 8px;
  overflow: hidden;
}

.gh-agent-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.42rem 0.7rem;
  background: var(--litecr-surface);
  border: none;
  color: var(--vp-c-text-1, inherit);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.gh-copy-mini {
  font-size: 0.72rem;
  padding: 0.12rem 0.45rem;
  border-radius: 5px;
  border: 1px solid var(--litecr-border);
  color: var(--vp-c-accent);
  background: var(--litecr-surface-alt);
}

.gh-agent-pre {
  margin: 0 !important;
  padding: 0.65rem 0.75rem !important;
  border-top: 1px solid var(--litecr-border);
  font-size: 0.76rem !important;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--litecr-surface-alt) !important;
}

/* Tab 2: Follow-up & APPROVED */
.gh-thread-row {
  display: flex;
  gap: 0.65rem;
  padding: 0.72rem 0.9rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.85rem;
}

.gh-thread-text p {
  margin: 0.2rem 0 0;
  color: var(--litecr-muted);
  line-height: 1.5;
}

.gh-resolved-bar {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.48rem 0.9rem;
  background: var(--litecr-surface);
  font-size: 0.8rem;
  font-weight: 600;
  color: #059669;
}
[data-theme='dark'] .gh-resolved-bar {
  color: #34d399;
}

.gh-approved-card {
  border-color: rgba(16, 185, 129, 0.45);
}

.gh-approved-pill {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.12rem 0.52rem;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  color: #059669;
}
[data-theme='dark'] .gh-approved-pill {
  color: #34d399;
}

.gh-muted-meta {
  font-size: 0.76rem;
  color: var(--litecr-muted);
}

.gh-approved-lead {
  margin: 0 0 0.4rem;
  font-weight: 600;
}

.gh-prev-block {
  margin-top: 0.75rem;
  padding: 0.65rem 0.8rem;
  border-radius: 8px;
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
}

.gh-prev-title {
  font-weight: 700;
  font-size: 0.82rem;
  margin-bottom: 0.4rem;
}

.gh-prev-block ul {
  margin: 0;
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.82rem;
}

.gh-fixed-pill {
  display: inline-block;
  margin: 0 0.3rem;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}
[data-theme='dark'] .gh-fixed-pill {
  color: #34d399;
}

.gh-check-box {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.9rem;
  border-radius: 10px;
  border: 1px solid rgba(16, 185, 129, 0.4);
  background: rgba(16, 185, 129, 0.08);
  font-size: 0.86rem;
}

.gh-check-pass {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #10b981;
  color: #fff;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* Tab 3: Real Archify Diagram */
.gh-open-svg {
  margin-left: auto;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
}

.gh-diagram-canvas {
  padding: 0.75rem;
  background: #f4f5f7;
  display: flex;
  justify-content: center;
  overflow-x: auto;
}

[data-theme='dark'] .gh-diagram-canvas {
  background: #020617;
}

.gh-diagram-img {
  max-height: 760px;
  max-width: 100%;
  width: auto;
  height: auto;
  display: block;
  margin: 0 auto;
  border-radius: 6px;
}

.only-dark {
  display: none;
}
[data-theme='dark'] .only-light {
  display: none;
}
[data-theme='dark'] .only-dark {
  display: block;
}
[data-theme='dark'] a.only-dark {
  display: inline;
}

.gh-diagram-foot {
  padding: 0.6rem 0.9rem;
  border-top: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  font-size: 0.8rem;
  color: var(--litecr-muted);
  line-height: 1.5;
}

/* Compact Hero placement (replaces hero image on right side of first screen) */
.lcr-showcase-section.is-hero {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 0;
  text-align: left;
  color: var(--litecr-ink);
  font-family: var(--vp-font-family-base, system-ui, -apple-system, sans-serif);
}

.is-hero .lcr-showcase-tabs {
  margin-bottom: 0.6rem;
}

.is-hero .lcr-tab-bar {
  width: 100%;
  justify-content: space-between;
  gap: 0.2rem;
  padding: 0.24rem;
  border-radius: 11px;
  box-shadow: 0 2px 10px -4px rgba(15, 23, 42, 0.08);
}

.is-hero .lcr-tab {
  flex: 1 1 auto;
  justify-content: center;
  gap: 0.32rem;
  font-size: 0.76rem;
  padding: 0.34rem 0.45rem;
  white-space: nowrap;
}

.is-hero .lcr-tab-badge {
  font-size: 0.63rem;
  padding: 0.06rem 0.32rem;
}

.is-hero .gh-frame {
  border-radius: 15px;
  box-shadow:
    0 22px 54px -20px rgba(8, 145, 178, 0.22),
    0 4px 16px -4px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  height: 516px;
}

.is-hero .gh-topbar {
  padding: 0.52rem 0.85rem;
  gap: 0.55rem;
  flex-shrink: 0;
}

.is-hero .gh-pr-title {
  font-size: 0.74rem;
}

.is-hero .gh-state {
  font-size: 0.67rem;
  padding: 0.12rem 0.48rem;
}

.is-hero .gh-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.72rem 0.8rem 0.82rem;
  gap: 0.62rem;
  scrollbar-width: thin;
}

.is-hero .gh-body > * {
  flex-shrink: 0;
}

.is-hero .gh-body-analytics {
  padding: 0.7rem 0.78rem;
}

.is-hero .gh-file-header {
  padding: 0.36rem 0.7rem;
  font-size: 0.73rem;
}

.is-hero .gh-diff {
  font-size: 0.71rem;
  line-height: 1.45;
}

.is-hero .gh-diff-line {
  padding: 0.06rem 0.6rem;
}

.is-hero .gh-comment-head,
.is-hero .gh-approved-head {
  padding: 0.42rem 0.7rem;
  font-size: 0.75rem;
  gap: 0.35rem;
}

.is-hero .gh-avatar {
  width: 19px;
  height: 19px;
  font-size: 0.66rem;
}

.is-hero .gh-comment-content {
  padding: 0.56rem 0.72rem 0.64rem;
  font-size: 0.78rem;
}

.is-hero .gh-finding-title {
  margin-bottom: 0.22rem;
  font-size: 0.79rem;
}

.is-hero .gh-finding-text {
  font-size: 0.75rem;
  line-height: 1.48;
}

.is-hero .gh-suggestion {
  margin-top: 0.5rem;
}

.is-hero .gh-suggestion-bar {
  padding: 0.26rem 0.6rem;
  font-size: 0.7rem;
}

.is-hero .gh-apply-pill {
  font-size: 0.66rem;
  padding: 0.1rem 0.42rem;
}

.is-hero .gh-secondary-grid {
  gap: 0.6rem;
}

.is-hero .gh-mini-path {
  margin-bottom: 0.22rem;
  font-size: 0.7rem;
}

.is-hero .gh-agent-details {
  margin-top: 0.48rem;
}

.is-hero .gh-agent-toggle {
  padding: 0.32rem 0.55rem;
  font-size: 0.72rem;
}

.is-hero .gh-thread-row {
  padding: 0.52rem 0.72rem;
  font-size: 0.76rem;
}

.is-hero .gh-resolved-bar {
  padding: 0.36rem 0.72rem;
  font-size: 0.73rem;
}

.is-hero .gh-prev-block {
  margin-top: 0.5rem;
  padding: 0.5rem 0.65rem;
}

.is-hero .gh-prev-block ul {
  font-size: 0.74rem;
  gap: 0.24rem;
}

.is-hero .gh-check-box {
  padding: 0.5rem 0.72rem;
  font-size: 0.77rem;
}

.is-hero .gh-diagram-canvas {
  padding: 0.5rem;
}

.is-hero .gh-diagram-img {
  max-height: 335px;
}

.is-hero .gh-diagram-foot {
  padding: 0.48rem 0.72rem;
  font-size: 0.73rem;
}

@media (max-width: 780px) {
  .gh-secondary-grid {
    grid-template-columns: 1fr;
  }

  .is-hero .gh-frame {
    height: auto;
    max-height: none;
  }

  .is-hero .gh-body {
    overflow-y: visible;
  }

  .is-hero .lcr-tab-bar {
    flex-wrap: nowrap;
    overflow-x: auto;
    justify-content: flex-start;
  }

  .is-hero .lcr-tab {
    flex: 0 0 auto;
  }
}
</style>
