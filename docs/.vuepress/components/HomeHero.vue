<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import HeroAnalyticsPreview from './HeroAnalyticsPreview.vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
}>();

const isZh = computed(() => props.lang === 'zh');

type PanelId = 'review' | 'followup' | 'diagram' | 'flow' | 'analytics';
const panelOrder: PanelId[] = ['review', 'followup', 'diagram', 'flow', 'analytics'];

const activePanel = ref<PanelId>('review');
const isPlaying = ref(true);
const isHovering = ref(false);
const wordIndex = ref(0);
const promptOpen = ref(false);
const copiedPrompt = ref(false);

let panelTimer: ReturnType<typeof setInterval> | null = null;
let wordTimer: ReturnType<typeof setInterval> | null = null;
let hoverTimer: ReturnType<typeof setTimeout> | null = null;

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

function clearHoverTimer() {
  if (hoverTimer) {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  }
}

function selectPanel(id: PanelId, pauseAuto = true) {
  clearHoverTimer();
  activePanel.value = id;
  if (pauseAuto) isPlaying.value = false;
}

function onPanelPointerEnter(id: PanelId, event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  clearHoverTimer();
  if (activePanel.value === id) return;
  hoverTimer = setTimeout(() => {
    activePanel.value = id;
    hoverTimer = null;
  }, 60);
}

function onAccordionLeave() {
  isHovering.value = false;
  clearHoverTimer();
}

function togglePlay() {
  isPlaying.value = !isPlaying.value;
}

async function copyAgentPrompt() {
  isPlaying.value = false;
  try {
    await navigator.clipboard.writeText(sampleAgentPrompt);
    copiedPrompt.value = true;
    setTimeout(() => (copiedPrompt.value = false), 1800);
  } catch {
    copiedPrompt.value = false;
  }
}

onMounted(() => {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!reduced) {
    wordTimer = setInterval(() => {
      wordIndex.value = (wordIndex.value + 1) % 3;
    }, 2800);

    panelTimer = setInterval(() => {
      if (!isPlaying.value || isHovering.value) return;
      const idx = panelOrder.indexOf(activePanel.value);
      activePanel.value = panelOrder[(idx + 1) % panelOrder.length];
    }, 6500);
  }
});

onBeforeUnmount(() => {
  if (panelTimer) clearInterval(panelTimer);
  if (wordTimer) clearInterval(wordTimer);
  clearHoverTimer();
});

const copy = computed(() =>
  isZh.value
    ? {
        eyebrow: 'SELF-HOSTED AI CODE REVIEW',
        h1Line1: '让每个 PR 更快合入，',
        h1Line2Prefix: '绝不妥协于',
        words: [
          { text: '代码质量', tone: 'tone-emerald' },
          { text: '数据隐私', tone: 'tone-cyan' },
          { text: '完全掌控', tone: 'tone-amber' },
        ],
        tagline:
          '部署在你自己 Cloudflare Workers 上的开源 GitHub App，自带任意模型 API —— 代码零经第三方。',
        ctaPrimary: '立即部署',
        ctaSecondary: '快速开始',
        ctaSecondaryHref: '/zh/guide/quick-start.html',
        panels: [
          { id: 'review' as const, num: '01', title: '行内审查', sub: '逐行定位、对抗核查与一键修复' },
          { id: 'followup' as const, num: '02', title: '跟进闭环', sub: '核实修复并自动 resolve' },
          { id: 'diagram' as const, num: '03', title: '架构图', sub: '私有仓原生安全的双主题 SVG' },
          { id: 'flow' as const, num: '04', title: '流程图', sub: '核心执行时序一目了然' },
          { id: 'analytics' as const, num: '05', title: 'PR 统计', sub: '复杂度、轮次与可解释 A–D 评级' },
        ],
        playLabel: '恢复自动轮播',
        pauseLabel: '暂停自动轮播',
        // Panel 01: Review
        commentAgo: 'commented 2 minutes ago',
        p1Title: '未知仓库可见性不应命中 public 执行器（fail-open 风险）',
        p1Body:
          '当旧任务记录缺少 `repo_private` 字段时，`!task.repo_private` 会把未知可见性当成公开仓，导致私有 PR 被派发到公开 Actions 池。应显式要求 `task.repo_private === 0`。',
        suggestionLabel: 'Suggested change',
        applyBtn: 'Commit suggestion',
        p2Title: '热池空闲回收未扣减单次审查超时预算',
        p2Body:
          '如果 `maxRuntimeSec` 接近 Actions 作业上限，尾部领到的长审查可能被强杀。建议用 `jobLimit - reviewTimeout` 自动封顶。',
        promptSummary: 'Prompt for AI agents',
        copyBtn: '复制 Prompt',
        copiedBtn: '已复制 ✓',
        // Panel 02: Follow-up
        threadAuthor: 'stkevintan',
        threadReply: '已在 `f33d849` 改为显式判断 `repo_private === 0`，并补了 fail-closed 单测。',
        botReply:
          '已在 `f33d849` 核实：`matchesVisibility()` 现在严格要求 `repo_private === 0` 才匹配 `public`，覆盖 `undefined` 与私有仓场景。',
        resolvedBanner: 'litecr-bot resolved this conversation',
        approvedBadge: 'Approved',
        approvedMeta: 'reviewed commit f33d849 · 刚刚',
        approvedLead: 'No issues found for f33d849.',
        prevHeading: 'Previous findings',
        prevItems: [
          { ref: 'worker/src/providers.ts:44', status: 'fixed', note: '显式要求 repo_private === 0，未知可见性回落私有通道' },
          { ref: 'runner/pool.ts:89', status: 'fixed', note: '按 reviewTimeout 自动封顶 maxRuntimeSec' },
          { ref: 'worker/src/hub.ts:112', status: 'fixed', note: '抽离公共 normalizeVisibility()' },
        ],
        checkTitle: 'pr-review-bot — All checks have passed',
        checkMeta: '0 blocking · 0 unresolved threads · Ready to merge',
        // Panel 03 & 04: Diagrams
        diagramMeta: 'PR #24 · 明/暗双主题自动适配 · 孤立分支零外链',
        diagramCaption:
          '真实由 LiteCR 在 PR #24 生成的架构 SVG，经 Worker 校验后原子提交至受保护孤立分支 `pr-review-bot-assets`。',
        flowCaption:
          '同一 PR #24 自动生成的时序流程图 SVG，完整呈现 Actions Warm Pool 建连、领单与空闲回收路径。',
        openFull: '查看原图 ↗',
      }
    : {
        eyebrow: 'SELF-HOSTED AI CODE REVIEW',
        h1Line1: 'The fastest path from PR to merge,',
        h1Line2Prefix: 'without sacrificing ',
        words: [
          { text: 'quality', tone: 'tone-emerald' },
          { text: 'privacy', tone: 'tone-cyan' },
          { text: 'control', tone: 'tone-amber' },
        ],
        tagline:
          'Your own GitHub App on Cloudflare Workers with Bring Your Own AI — zero servers, zero third-party SaaS.',
        ctaPrimary: 'Deploy now',
        ctaSecondary: 'Quick Start',
        ctaSecondaryHref: '/guide/quick-start.html',
        panels: [
          { id: 'review' as const, num: '01', title: 'Review', sub: 'every PR automatically' },
          { id: 'followup' as const, num: '02', title: 'Follow-Up', sub: 'verify & auto-resolve' },
          { id: 'diagram' as const, num: '03', title: 'Diagram', sub: 'understand complex diffs' },
          { id: 'flow' as const, num: '04', title: 'Flow', sub: 'trace runtime paths' },
          { id: 'analytics' as const, num: '05', title: 'Analytics', sub: 'grades, rounds & complexity' },
        ],
        playLabel: 'Resume showcase rotation',
        pauseLabel: 'Pause showcase rotation',
        // Panel 01: Review
        commentAgo: 'commented 2 minutes ago',
        p1Title: 'Unknown repo visibility falls through to public runners (fail-open)',
        p1Body:
          'When an older task omits `repo_private`, `!task.repo_private` treats unknown visibility as public and routes private PRs to public pools. Require `task.repo_private === 0` explicitly.',
        suggestionLabel: 'Suggested change',
        applyBtn: 'Commit suggestion',
        p2Title: 'Warm-pool max runtime omits review timeout headroom',
        p2Body:
          'If `maxRuntimeSec` approaches the Actions job cap, late-claimed reviews can be killed mid-flight. Subtract `REVIEW_TIMEOUT_MS` automatically.',
        promptSummary: 'Prompt for AI agents',
        copyBtn: 'Copy prompt',
        copiedBtn: 'Copied ✓',
        // Panel 02: Follow-up
        threadAuthor: 'stkevintan',
        threadReply: 'Updated in `f33d849` to check `repo_private === 0` explicitly with a fail-closed unit test.',
        botReply:
          'Verified on `f33d849`: `matchesVisibility()` strictly requires `repo_private === 0` for `public` pools, covering `undefined` and private repos.',
        resolvedBanner: 'litecr-bot resolved this conversation',
        approvedBadge: 'Approved',
        approvedMeta: 'reviewed commit f33d849 · just now',
        approvedLead: 'No issues found for f33d849.',
        prevHeading: 'Previous findings',
        prevItems: [
          { ref: 'worker/src/providers.ts:44', status: 'fixed', note: 'Requires repo_private === 0; unknown fails closed' },
          { ref: 'runner/pool.ts:89', status: 'fixed', note: 'Caps maxRuntimeSec below job timeout minus review budget' },
          { ref: 'worker/src/hub.ts:112', status: 'fixed', note: 'Unified via shared normalizeVisibility()' },
        ],
        checkTitle: 'pr-review-bot — All checks have passed',
        checkMeta: '0 blocking · 0 unresolved threads · Ready to merge',
        // Panel 03 & 04: Diagrams
        diagramMeta: 'PR #24 · Auto light/dark SVG · Private-repo safe orphan branch',
        diagramCaption:
          'Genuine architecture SVG generated by LiteCR on PR #24 — validated by the Worker and committed to `pr-review-bot-assets` with zero external image hosts.',
        flowCaption:
          'Genuine sequence flow SVG generated by LiteCR on PR #24 — tracing warm-pool dispatch, WebSocket claim, execution, and idle shutdown.',
        openFull: 'Open full SVG ↗',
      },
);

const currentWord = computed(() => copy.value.words[wordIndex.value]);
</script>

<template>
  <section class="lcr-hero">
    <!-- Top Editorial Header (CodeRabbit-inspired asymmetric 2-col header) -->
    <div class="lcr-hero-head">
      <div class="lcr-hero-left">
        <div class="lcr-hero-eyebrow">{{ copy.eyebrow }}</div>
        <h1 class="lcr-hero-h1">
          <span class="lcr-h1-line">{{ copy.h1Line1 }}</span>
          <span class="lcr-h1-line">
            <span>{{ copy.h1Line2Prefix }}</span>
            <span class="lcr-word-slot">
              <Transition name="lcr-word" mode="out-in">
                <span :key="currentWord.text" class="lcr-word" :class="currentWord.tone">
                  {{ currentWord.text }}
                </span>
              </Transition>
            </span>
          </span>
        </h1>
      </div>

      <div class="lcr-hero-right">
        <p class="lcr-hero-tagline">{{ copy.tagline }}</p>
        <div class="lcr-hero-actions">
          <a href="#deploy" class="lcr-cta-primary">
            <span>{{ copy.ctaPrimary }}</span>
            <span class="lcr-cta-arrow" aria-hidden="true">→</span>
          </a>
          <a :href="copy.ctaSecondaryHref" class="lcr-cta-secondary">
            {{ copy.ctaSecondary }}
          </a>
        </div>
      </div>
    </div>

    <!-- Mobile Tab Bar (shown on <= 900px) -->
    <div class="lcr-mobile-tabs" role="tablist">
      <button
        v-for="p in copy.panels"
        :key="p.id"
        type="button"
        role="tab"
        :aria-selected="activePanel === p.id"
        class="lcr-mobile-tab"
        :class="{ active: activePanel === p.id }"
        @click="selectPanel(p.id, true)"
      >
        <span class="lcr-mt-num">{{ p.num }}</span>
        <span>{{ p.title }}</span>
      </button>
    </div>

    <!-- 5-Column Horizontal Accordion Showcase (CodeRabbit signature pattern) -->
    <div
      class="lcr-acc"
      @mouseenter="isHovering = true"
      @mouseleave="onAccordionLeave"
    >
      <!-- PANEL 01: Review -->
      <div
        class="lcr-acc-panel"
        :class="{ 'is-active': activePanel === 'review' }"
        @pointerenter="onPanelPointerEnter('review', $event)"
        @click="activePanel !== 'review' && selectPanel('review', true)"
      >
        <button
          type="button"
          class="lcr-acc-head"
          :aria-expanded="activePanel === 'review'"
          @focus="selectPanel('review', false)"
          @click.stop="selectPanel('review', true)"
        >
          <span class="lcr-acc-num">{{ copy.panels[0].num }}</span>
          <span class="lcr-acc-title">{{ copy.panels[0].title }}</span>
          <span class="lcr-acc-sub">{{ copy.panels[0].sub }}</span>
        </button>

        <div class="lcr-acc-body">
          <div class="lcr-acc-stage lcr-stage-review">
            <div class="cr-comment-wrap">
              <div class="cr-avatar-col" aria-hidden="true">
                <div class="cr-bot-icon">L</div>
              </div>
              <div class="cr-comment-card">
                <div class="cr-comment-header">
                  <strong>litecr-bot</strong>
                  <span class="cr-bot-pill">bot</span>
                  <span class="cr-ago">{{ copy.commentAgo }}</span>
                  <span class="cr-verified-pill">✓ Verified</span>
                </div>

                <div class="cr-comment-inner">
                  <div class="cr-sev-row">
                    <span class="cr-sev-warn">▲ Potential issue</span>
                    <span class="cr-sev-sep">|</span>
                    <span class="cr-sev-dot" />
                    <span class="cr-sev-label">P1 · Blocking</span>
                    <code class="cr-file-pill">worker/src/providers.ts:44</code>
                  </div>

                  <div class="cr-finding-title">{{ copy.p1Title }}</div>
                  <p class="cr-finding-desc">
                    <template v-for="(seg, idx) in splitCode(copy.p1Body)" :key="idx">
                      <code v-if="seg.code">{{ seg.text }}</code>
                      <template v-else>{{ seg.text }}</template>
                    </template>
                  </p>

                  <div class="cr-diff-box">
                    <div class="cr-diff-hunk">@@ -43,3 +43,3 @@ function matchesVisibility(provider, task)</div>
                    <div class="cr-diff-line is-del"><span>-</span><code>  if (provider.visibility === 'public') return !task.repo_private;</code></div>
                    <div class="cr-diff-line is-add"><span>+</span><code>  if (provider.visibility === 'public') return task.repo_private === 0;</code></div>
                    <div class="cr-diff-line is-ctx"><span> </span><code>  if (provider.visibility === 'private') return task.repo_private !== 0;</code></div>
                  </div>

                  <div class="cr-suggestion-foot">
                    <span class="cr-suggest-toggle">▸ {{ copy.suggestionLabel }}</span>
                    <span class="cr-commit-pill">{{ copy.applyBtn }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Secondary P2 + Prompt for AI agents compact card -->
            <div class="cr-mini-card">
              <div class="cr-mini-top">
                <span class="cr-p2-badge">P2 · Edge case</span>
                <code>runner/pool.ts:89</code>
                <span class="cr-mini-title">{{ copy.p2Title }}</span>
              </div>
              <div class="cr-agent-bar">
                <button
                  type="button"
                  class="cr-agent-toggle"
                  @click.stop="isPlaying = false; promptOpen = !promptOpen"
                >
                  <span>{{ promptOpen ? '▾' : '▸' }} 🤖 {{ copy.promptSummary }}</span>
                </button>
                <button type="button" class="cr-copy-btn" @click.stop="copyAgentPrompt">
                  {{ copiedPrompt ? copy.copiedBtn : copy.copyBtn }}
                </button>
              </div>
              <pre v-if="promptOpen" class="cr-agent-pre"><code>{{ sampleAgentPrompt }}</code></pre>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 02: Follow-Up -->
      <div
        class="lcr-acc-panel"
        :class="{ 'is-active': activePanel === 'followup' }"
        @pointerenter="onPanelPointerEnter('followup', $event)"
        @click="activePanel !== 'followup' && selectPanel('followup', true)"
      >
        <button
          type="button"
          class="lcr-acc-head"
          :aria-expanded="activePanel === 'followup'"
          @focus="selectPanel('followup', false)"
          @click.stop="selectPanel('followup', true)"
        >
          <span class="lcr-acc-num">{{ copy.panels[1].num }}</span>
          <span class="lcr-acc-title">{{ copy.panels[1].title }}</span>
          <span class="lcr-acc-sub">{{ copy.panels[1].sub }}</span>
        </button>

        <div class="lcr-acc-body">
          <div class="lcr-acc-stage lcr-stage-followup">
            <div class="cr-thread-card">
              <div class="cr-thread-item">
                <span class="cr-user-dot">S</span>
                <div class="cr-thread-body">
                  <strong>{{ copy.threadAuthor }}</strong>
                  <p>
                    <template v-for="(seg, idx) in splitCode(copy.threadReply)" :key="idx">
                      <code v-if="seg.code">{{ seg.text }}</code>
                      <template v-else>{{ seg.text }}</template>
                    </template>
                  </p>
                </div>
              </div>
              <div class="cr-thread-item">
                <span class="cr-bot-mini">L</span>
                <div class="cr-thread-body">
                  <strong>litecr-bot</strong> <span class="cr-bot-pill">bot</span>
                  <p>
                    <template v-for="(seg, idx) in splitCode(copy.botReply)" :key="idx">
                      <code v-if="seg.code">{{ seg.text }}</code>
                      <template v-else>{{ seg.text }}</template>
                    </template>
                  </p>
                </div>
              </div>
              <div class="cr-resolved-strip">
                <span class="cr-ok-dot">✓</span>
                <span>{{ copy.resolvedBanner }}</span>
              </div>
            </div>

            <div class="cr-approved-card">
              <div class="cr-approved-top">
                <span class="cr-bot-mini">L</span>
                <strong>litecr-bot</strong>
                <span class="cr-approved-pill">✓ {{ copy.approvedBadge }}</span>
                <span class="cr-ago">{{ copy.approvedMeta }}</span>
              </div>
              <div class="cr-approved-body">
                <div class="cr-approved-lead"><code>{{ copy.approvedLead }}</code></div>
                <div class="cr-prev-box">
                  <div class="cr-prev-head">{{ copy.prevHeading }}</div>
                  <div v-for="item in copy.prevItems" :key="item.ref" class="cr-prev-row">
                    <code>{{ item.ref }}</code>
                    <span class="cr-fixed-tag">{{ item.status }}</span>
                    <span class="cr-prev-note">{{ item.note }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="cr-check-strip">
              <span class="cr-check-ok">✓</span>
              <div>
                <strong>{{ copy.checkTitle }}</strong>
                <div class="cr-ago">{{ copy.checkMeta }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 03: Architecture Diagram -->
      <div
        class="lcr-acc-panel"
        :class="{ 'is-active': activePanel === 'diagram' }"
        @pointerenter="onPanelPointerEnter('diagram', $event)"
        @click="activePanel !== 'diagram' && selectPanel('diagram', true)"
      >
        <button
          type="button"
          class="lcr-acc-head"
          :aria-expanded="activePanel === 'diagram'"
          @focus="selectPanel('diagram', false)"
          @click.stop="selectPanel('diagram', true)"
        >
          <span class="lcr-acc-num">{{ copy.panels[2].num }}</span>
          <span class="lcr-acc-title">{{ copy.panels[2].title }}</span>
          <span class="lcr-acc-sub">{{ copy.panels[2].sub }}</span>
        </button>

        <div class="lcr-acc-body">
          <div class="lcr-acc-stage lcr-stage-svg">
            <div class="cr-svg-card">
              <div class="cr-svg-top">
                <span class="cr-bot-mini">L</span>
                <strong>litecr-bot</strong>
                <span class="cr-bot-pill">SVG</span>
                <span class="cr-ago">{{ copy.diagramMeta }}</span>
                <a
                  href="/showcase/pr-diagram-light.svg"
                  target="_blank"
                  rel="noopener"
                  class="cr-open-link only-light"
                  @click.stop
                >{{ copy.openFull }}</a>
                <a
                  href="/showcase/pr-diagram-dark.svg"
                  target="_blank"
                  rel="noopener"
                  class="cr-open-link only-dark"
                  @click.stop
                >{{ copy.openFull }}</a>
              </div>
              <div class="cr-svg-canvas">
                <img
                  src="/showcase/pr-diagram-light.svg"
                  alt="LiteCR PR architecture diagram (light)"
                  class="cr-svg-img only-light"
                />
                <img
                  src="/showcase/pr-diagram-dark.svg"
                  alt="LiteCR PR architecture diagram (dark)"
                  class="cr-svg-img only-dark"
                />
              </div>
              <div class="cr-svg-foot">
                <template v-for="(seg, idx) in splitCode(copy.diagramCaption)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 04: Sequence Flow -->
      <div
        class="lcr-acc-panel"
        :class="{ 'is-active': activePanel === 'flow' }"
        @pointerenter="onPanelPointerEnter('flow', $event)"
        @click="activePanel !== 'flow' && selectPanel('flow', true)"
      >
        <button
          type="button"
          class="lcr-acc-head"
          :aria-expanded="activePanel === 'flow'"
          @focus="selectPanel('flow', false)"
          @click.stop="selectPanel('flow', true)"
        >
          <span class="lcr-acc-num">{{ copy.panels[3].num }}</span>
          <span class="lcr-acc-title">{{ copy.panels[3].title }}</span>
          <span class="lcr-acc-sub">{{ copy.panels[3].sub }}</span>
        </button>

        <div class="lcr-acc-body">
          <div class="lcr-acc-stage lcr-stage-svg">
            <div class="cr-svg-card">
              <div class="cr-svg-top">
                <span class="cr-bot-mini">L</span>
                <strong>litecr-bot</strong>
                <span class="cr-bot-pill">FLOW</span>
                <span class="cr-ago">{{ copy.diagramMeta }}</span>
                <a
                  href="/showcase/pr-flow-light.svg"
                  target="_blank"
                  rel="noopener"
                  class="cr-open-link only-light"
                  @click.stop
                >{{ copy.openFull }}</a>
                <a
                  href="/showcase/pr-flow-dark.svg"
                  target="_blank"
                  rel="noopener"
                  class="cr-open-link only-dark"
                  @click.stop
                >{{ copy.openFull }}</a>
              </div>
              <div class="cr-svg-canvas">
                <img
                  src="/showcase/pr-flow-light.svg"
                  alt="LiteCR PR sequence flow diagram (light)"
                  class="cr-svg-img only-light"
                />
                <img
                  src="/showcase/pr-flow-dark.svg"
                  alt="LiteCR PR sequence flow diagram (dark)"
                  class="cr-svg-img only-dark"
                />
              </div>
              <div class="cr-svg-foot">
                <template v-for="(seg, idx) in splitCode(copy.flowCaption)" :key="idx">
                  <code v-if="seg.code">{{ seg.text }}</code>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PANEL 05: PR Analytics Dashboard -->
      <div
        class="lcr-acc-panel"
        :class="{ 'is-active': activePanel === 'analytics' }"
        @pointerenter="onPanelPointerEnter('analytics', $event)"
        @click="activePanel !== 'analytics' && selectPanel('analytics', true)"
      >
        <button
          type="button"
          class="lcr-acc-head"
          :aria-expanded="activePanel === 'analytics'"
          @focus="selectPanel('analytics', false)"
          @click.stop="selectPanel('analytics', true)"
        >
          <span class="lcr-acc-num">{{ copy.panels[4].num }}</span>
          <span class="lcr-acc-title">{{ copy.panels[4].title }}</span>
          <span class="lcr-acc-sub">{{ copy.panels[4].sub }}</span>
        </button>

        <div class="lcr-acc-body" @click="isPlaying = false">
          <div class="lcr-acc-stage lcr-stage-analytics">
            <HeroAnalyticsPreview :lang="props.lang" embedded />
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom right play/pause button (CodeRabbit signature control) -->
    <div class="lcr-acc-controls">
      <button
        type="button"
        class="lcr-play-btn"
        :aria-label="isPlaying ? copy.pauseLabel : copy.playLabel"
        :title="isPlaying ? copy.pauseLabel : copy.playLabel"
        @click="togglePlay"
      >
        <svg v-if="isPlaying" viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
          <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" />
          <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" />
        </svg>
        <svg v-else viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
          <path d="M4 2.7a.7.7 0 0 1 1.06-.6l8.2 4.8a.7.7 0 0 1 0 1.2l-8.2 4.8A.7.7 0 0 1 4 12.3V2.7Z" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.lcr-hero {
  max-width: 1240px;
  margin: 0 auto;
  padding: 2.75rem 1.5rem 1.25rem;
}

/* Asymmetric editorial header */
.lcr-hero-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2.5rem;
  margin-bottom: 2.1rem;
}

.lcr-hero-left {
  flex: 1 1 60%;
  min-width: 0;
}

.lcr-hero-eyebrow {
  font-family: var(--font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--litecr-good);
  margin-bottom: 0.75rem;
}

.lcr-hero-h1 {
  margin: 0;
  font-size: clamp(2rem, 3.25vw, 2.85rem);
  font-weight: 600;
  line-height: 1.14;
  letter-spacing: -0.03em;
  color: var(--litecr-ink);
}

.lcr-h1-line {
  display: block;
}

.lcr-word-slot {
  display: inline-grid;
  vertical-align: bottom;
}

.lcr-word {
  display: inline-block;
  font-weight: 600;
}

.lcr-word.tone-emerald {
  color: #10b981;
}

.lcr-word.tone-cyan {
  color: #06b6d4;
}

.lcr-word.tone-amber {
  color: #f59e0b;
}

[data-theme='dark'] .lcr-word.tone-emerald {
  color: #34d399;
}

[data-theme='dark'] .lcr-word.tone-cyan {
  color: #22d3ee;
}

[data-theme='dark'] .lcr-word.tone-amber {
  color: #fbbf24;
}

.lcr-word-enter-active,
.lcr-word-leave-active {
  transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.lcr-word-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.lcr-word-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.lcr-hero-right {
  flex: 0 1 36%;
  max-width: 410px;
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
}

.lcr-hero-tagline {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.55;
  color: var(--litecr-muted);
}

.lcr-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.lcr-cta-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1.15rem;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none !important;
  background: #0f172a;
  color: #ffffff !important;
  border: 1px solid #0f172a;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.lcr-cta-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

[data-theme='dark'] .lcr-cta-primary {
  background: #ffffff;
  color: #0d0c10 !important;
  border-color: #ffffff;
}

.lcr-cta-arrow {
  transition: transform 0.16s ease;
}

.lcr-cta-primary:hover .lcr-cta-arrow {
  transform: translateX(2px);
}

.lcr-cta-secondary {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1.05rem;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 500;
  text-decoration: none !important;
  background: transparent;
  color: var(--litecr-ink) !important;
  border: 1px solid var(--litecr-border);
  transition: border-color 0.16s ease, background 0.16s ease;
}

.lcr-cta-secondary:hover {
  border-color: var(--vp-c-accent);
  background: var(--litecr-surface);
}

/* Mobile pill tabs (hidden on desktop) */
.lcr-mobile-tabs {
  display: none;
}

/* 5-Column Horizontal Accordion */
.lcr-acc {
  display: flex;
  width: 100%;
  height: 492px;
  border: 1px solid var(--litecr-border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--litecr-surface);
  box-shadow: 0 24px 60px -36px rgba(15, 23, 42, 0.28);
}

[data-theme='dark'] .lcr-acc {
  background: #100f14;
  box-shadow: 0 28px 80px -30px rgba(0, 0, 0, 0.75);
}

.lcr-acc-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1 1 0%;
  min-width: 124px;
  overflow: hidden;
  border-right: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  transition:
    flex-grow 0.48s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.22s ease;
  cursor: pointer;
}

[data-theme='dark'] .lcr-acc-panel {
  background: #100f14;
}

.lcr-acc-panel:last-child {
  border-right: none;
}

.lcr-acc-panel:not(.is-active):hover {
  background: var(--litecr-surface-alt);
}

[data-theme='dark'] .lcr-acc-panel:not(.is-active):hover {
  background: #15141b;
}

.lcr-acc-panel.is-active {
  flex: 5.5 1 0%;
  cursor: default;
  background: var(--litecr-surface-alt);
}

[data-theme='dark'] .lcr-acc-panel.is-active {
  background: #131218;
}

/* Accordion column header */
.lcr-acc-head {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  width: 100%;
  height: 48px;
  padding: 0 0.78rem;
  border: none;
  border-bottom: 1px solid var(--litecr-border);
  background: transparent;
  color: var(--litecr-muted);
  font-family: inherit;
  font-size: 0.83rem;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.18s ease, padding 0.25s ease;
}

.lcr-acc-panel.is-active .lcr-acc-head {
  padding: 0 1.35rem;
  color: var(--litecr-ink);
}

.lcr-acc-panel:not(.is-active):hover .lcr-acc-head {
  color: var(--litecr-ink);
}

.lcr-acc-num {
  font-family: var(--font-family-code, ui-monospace, monospace);
  font-size: 0.76rem;
  font-weight: 600;
  opacity: 0.55;
  flex-shrink: 0;
}

.lcr-acc-panel.is-active .lcr-acc-num {
  opacity: 1;
  color: var(--litecr-ink);
}

.lcr-acc-title {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 1;
}

.lcr-acc-panel.is-active .lcr-acc-title {
  flex-shrink: 0;
}

.lcr-acc-sub {
  font-weight: 400;
  color: var(--litecr-muted);
  font-size: 0.82rem;
  opacity: 0;
  max-width: 0;
  overflow: hidden;
  transition: opacity 0.25s ease 0.08s;
}

.lcr-acc-panel.is-active .lcr-acc-sub {
  opacity: 1;
  max-width: 360px;
}

/* Accordion body + peek veil */
.lcr-acc-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.lcr-acc-panel.is-active .lcr-acc-body {
  overflow-y: auto;
  scrollbar-width: thin;
}

/* Peek veil on collapsed panels: fades right & bottom edges just like CodeRabbit */
.lcr-acc-panel:not(.is-active) .lcr-acc-body::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, transparent 0%, rgba(248, 250, 252, 0.55) 68%, rgba(248, 250, 252, 0.96) 100%),
    linear-gradient(180deg, transparent 58%, rgba(248, 250, 252, 0.92) 100%);
  transition: opacity 0.25s ease;
}

[data-theme='dark'] .lcr-acc-panel:not(.is-active) .lcr-acc-body::after {
  background:
    linear-gradient(90deg, rgba(16, 15, 20, 0.25) 0%, rgba(16, 15, 20, 0.62) 66%, rgba(16, 15, 20, 0.96) 100%),
    linear-gradient(180deg, transparent 52%, rgba(16, 15, 20, 0.92) 100%);
}

.lcr-acc-panel:not(.is-active):hover .lcr-acc-body::after {
  opacity: 0.78;
}

/* Fixed-width inner stage so collapsed panels show crisp left-edge slices without squashing */
.lcr-acc-stage {
  width: 660px;
  min-width: 660px;
  max-width: 100%;
  padding: 1.25rem 1.35rem;
  box-sizing: border-box;
  transition: opacity 0.28s ease;
}

.lcr-acc-panel.is-active .lcr-acc-stage {
  width: 100%;
  min-width: 0;
  opacity: 1;
}

.lcr-acc-panel:not(.is-active) .lcr-acc-stage {
  opacity: 0.62;
  pointer-events: none;
  user-select: none;
}

/* Bottom right play/pause button */
.lcr-acc-controls {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.7rem;
}

.lcr-play-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 7px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  color: var(--litecr-muted);
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;
}

.lcr-play-btn:hover {
  border-color: var(--vp-c-accent);
  color: var(--litecr-ink);
}

/* ---------- Panel 01: Review Card (CodeRabbit comment aesthetic) ---------- */
.lcr-stage-review {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.cr-comment-wrap {
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
}

.cr-bot-icon {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: linear-gradient(135deg, #0891b2, #10b981);
  color: #ffffff;
  font-weight: 800;
  font-size: 1.05rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 8px 20px -8px rgba(16, 185, 129, 0.55);
}

.cr-comment-card {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--litecr-border);
  border-radius: 10px;
  background: var(--litecr-surface);
  overflow: hidden;
}

[data-theme='dark'] .cr-comment-card {
  background: #17161e;
}

.cr-comment-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 0.95rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.8rem;
}

.cr-bot-pill {
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.06rem 0.42rem;
  border-radius: 999px;
  border: 1px solid var(--litecr-border);
  color: var(--litecr-muted);
}

.cr-ago {
  font-size: 0.76rem;
  color: var(--litecr-muted);
}

.cr-verified-pill {
  margin-left: auto;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--litecr-good);
  background: rgba(16, 185, 129, 0.12);
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
}

.cr-comment-inner {
  padding: 0.85rem 0.95rem 0.9rem;
}

.cr-sev-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.cr-sev-warn {
  color: #d97706;
}

[data-theme='dark'] .cr-sev-warn {
  color: #fbbf24;
}

.cr-sev-sep {
  color: var(--litecr-border);
}

.cr-sev-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ef4444;
}

.cr-sev-label {
  color: #dc2626;
}

[data-theme='dark'] .cr-sev-label {
  color: #f87171;
}

.cr-file-pill {
  margin-left: auto;
  font-size: 0.72rem;
  padding: 0.08rem 0.45rem;
  border-radius: 5px;
  background: var(--litecr-surface-alt);
  border: 1px solid var(--litecr-border);
  color: var(--litecr-muted);
}

.cr-finding-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--litecr-ink);
  margin-bottom: 0.35rem;
}

.cr-finding-desc {
  margin: 0 0 0.75rem;
  font-size: 0.8rem;
  line-height: 1.55;
  color: var(--litecr-muted);
}

.cr-finding-desc code,
.cr-thread-body code,
.cr-svg-foot code {
  font-size: 0.74rem;
  padding: 0.05rem 0.3rem;
  border-radius: 4px;
  background: var(--vp-c-accent-soft);
  color: var(--litecr-ink);
}

.cr-diff-box {
  border: 1px solid var(--litecr-border);
  border-radius: 8px;
  overflow: hidden;
  font-family: var(--font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 0.73rem;
  line-height: 1.65;
  background: var(--litecr-surface-alt);
}

[data-theme='dark'] .cr-diff-box {
  background: #111016;
}

.cr-diff-hunk {
  padding: 0.32rem 0.7rem;
  color: var(--litecr-muted);
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.7rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cr-diff-line {
  display: flex;
  gap: 0.5rem;
  padding: 0.16rem 0.7rem;
  white-space: pre;
  overflow-x: auto;
}

.cr-diff-line span {
  width: 0.7rem;
  flex-shrink: 0;
  user-select: none;
  opacity: 0.75;
}

.cr-diff-line code {
  background: transparent;
  padding: 0;
  color: var(--litecr-ink);
  font-family: inherit;
}

.cr-diff-line.is-del {
  background: rgba(239, 68, 68, 0.13);
}

.cr-diff-line.is-del span {
  color: #ef4444;
}

.cr-diff-line.is-add {
  background: rgba(16, 185, 129, 0.14);
}

.cr-diff-line.is-add span {
  color: #10b981;
}

.cr-suggestion-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.65rem;
  font-size: 0.76rem;
  color: var(--litecr-muted);
}

.cr-commit-pill {
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  color: var(--litecr-ink);
  font-size: 0.72rem;
  font-weight: 600;
}

/* Secondary P2 + Prompt strip */
.cr-mini-card {
  margin-left: calc(38px + 0.85rem);
  border: 1px solid var(--litecr-border);
  border-radius: 10px;
  background: var(--litecr-surface);
  padding: 0.65rem 0.9rem;
}

[data-theme='dark'] .cr-mini-card {
  background: #17161e;
}

.cr-mini-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  margin-bottom: 0.5rem;
}

.cr-p2-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.15);
  color: #d97706;
}

[data-theme='dark'] .cr-p2-badge {
  color: #fbbf24;
}

.cr-mini-top code {
  font-size: 0.72rem;
  color: var(--litecr-muted);
}

.cr-mini-title {
  font-weight: 600;
  color: var(--litecr-ink);
}

.cr-agent-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.cr-agent-toggle {
  border: none;
  background: transparent;
  padding: 0;
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--litecr-muted);
  cursor: pointer;
}

.cr-agent-toggle:hover {
  color: var(--litecr-ink);
}

.cr-copy-btn {
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  color: var(--vp-c-accent);
  border-radius: 6px;
  padding: 0.16rem 0.55rem;
  font-size: 0.71rem;
  font-weight: 600;
  cursor: pointer;
}

.cr-agent-pre {
  margin: 0.55rem 0 0;
  padding: 0.6rem 0.75rem;
  border-radius: 7px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  font-size: 0.72rem;
  line-height: 1.5;
  white-space: pre-wrap;
  color: var(--litecr-ink);
}

/* ---------- Panel 02: Follow-Up ---------- */
.lcr-stage-followup {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.cr-thread-card,
.cr-approved-card {
  border: 1px solid var(--litecr-border);
  border-radius: 10px;
  background: var(--litecr-surface);
  overflow: hidden;
}

[data-theme='dark'] .cr-thread-card,
[data-theme='dark'] .cr-approved-card {
  background: #17161e;
}

.cr-thread-item {
  display: flex;
  gap: 0.6rem;
  padding: 0.65rem 0.9rem;
  border-bottom: 1px solid var(--litecr-border);
}

.cr-user-dot,
.cr-bot-mini {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ffffff;
}

.cr-user-dot {
  background: #475569;
}

.cr-bot-mini {
  background: linear-gradient(135deg, #0891b2, #10b981);
}

.cr-thread-body {
  font-size: 0.79rem;
  line-height: 1.5;
}

.cr-thread-body p {
  margin: 0.2rem 0 0;
  color: var(--litecr-muted);
}

.cr-resolved-strip {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.48rem 0.9rem;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--litecr-good);
  background: rgba(16, 185, 129, 0.08);
}

.cr-ok-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--litecr-good);
  color: #ffffff;
  font-size: 0.64rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cr-approved-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 0.9rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.79rem;
}

.cr-approved-pill {
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
  color: var(--litecr-good);
  background: rgba(16, 185, 129, 0.14);
}

.cr-approved-body {
  padding: 0.72rem 0.9rem;
}

.cr-approved-lead {
  margin-bottom: 0.55rem;
  font-size: 0.8rem;
}

.cr-approved-lead code {
  color: var(--litecr-good);
  font-weight: 600;
}

.cr-prev-box {
  border: 1px solid var(--litecr-border);
  border-radius: 8px;
  padding: 0.55rem 0.75rem;
  background: var(--litecr-surface-alt);
}

.cr-prev-head {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--litecr-ink);
  margin-bottom: 0.35rem;
}

.cr-prev-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem;
  font-size: 0.74rem;
  line-height: 1.55;
  margin-bottom: 0.2rem;
}

.cr-prev-row:last-child {
  margin-bottom: 0;
}

.cr-prev-row code {
  font-size: 0.71rem;
  color: var(--litecr-ink);
}

.cr-fixed-tag {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 0.02rem 0.38rem;
  border-radius: 999px;
  color: var(--litecr-good);
  background: rgba(16, 185, 129, 0.14);
}

.cr-prev-note {
  color: var(--litecr-muted);
}

.cr-check-strip {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem 0.9rem;
  border-radius: 10px;
  border: 1px solid rgba(16, 185, 129, 0.35);
  background: rgba(16, 185, 129, 0.07);
  font-size: 0.8rem;
}

.cr-check-ok {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--litecr-good);
  color: #ffffff;
  font-weight: 800;
  font-size: 0.78rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ---------- Panels 03 & 04: SVG Diagrams ---------- */
.lcr-stage-svg {
  height: 100%;
  display: flex;
}

.cr-svg-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--litecr-border);
  border-radius: 10px;
  background: var(--litecr-surface);
  overflow: hidden;
}

[data-theme='dark'] .cr-svg-card {
  background: #17161e;
}

.cr-svg-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.9rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.78rem;
}

.cr-open-link {
  margin-left: auto;
  font-size: 0.74rem;
  font-weight: 600;
}

.cr-svg-canvas {
  flex: 1 1 auto;
  min-height: 270px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
  background: var(--litecr-surface-alt);
  overflow: hidden;
}

.lcr-acc-panel:not(.is-active) .cr-svg-canvas {
  justify-content: flex-start;
  align-items: flex-start;
  padding: 0.9rem 0.65rem;
}

.cr-svg-img {
  max-width: 100%;
  max-height: 310px;
  width: auto;
  height: auto;
  display: block;
  border-radius: 6px;
}

.lcr-acc-panel:not(.is-active) .cr-svg-img {
  max-width: none;
  width: 580px;
  height: auto;
}

.cr-svg-foot {
  padding: 0.55rem 0.9rem;
  border-top: 1px solid var(--litecr-border);
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--litecr-muted);
}

.only-dark {
  display: none;
}

[data-theme='dark'] .only-light {
  display: none;
}

[data-theme='dark'] .only-dark {
  display: inline-flex;
}

[data-theme='dark'] .cr-svg-img.only-dark {
  display: block;
}

/* ---------- Panel 05: Analytics ---------- */
.lcr-stage-analytics {
  padding: 0.95rem 1.15rem;
}

/* ---------- Responsive: <= 900px ---------- */
@media (max-width: 900px) {
  .lcr-hero {
    padding: 1.85rem 1.15rem 1rem;
  }

  .lcr-hero-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.25rem;
    margin-bottom: 1.4rem;
  }

  .lcr-hero-right {
    max-width: none;
  }

  .lcr-mobile-tabs {
    display: flex;
    gap: 0.4rem;
    overflow-x: auto;
    padding-bottom: 0.65rem;
    scrollbar-width: none;
  }

  .lcr-mobile-tabs::-webkit-scrollbar {
    display: none;
  }

  .lcr-mobile-tab {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.42rem 0.75rem;
    border-radius: 8px;
    border: 1px solid var(--litecr-border);
    background: var(--litecr-surface);
    color: var(--litecr-muted);
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    flex-shrink: 0;
  }

  .lcr-mobile-tab.active {
    background: var(--litecr-ink);
    color: var(--litecr-surface-alt);
    border-color: var(--litecr-ink);
  }

  .lcr-mt-num {
    font-family: var(--font-family-code, ui-monospace, monospace);
    font-size: 0.7rem;
    opacity: 0.7;
  }

  .lcr-acc {
    display: block;
    height: auto;
  }

  .lcr-acc-panel {
    display: none;
    border-right: none;
    min-width: 0;
  }

  .lcr-acc-panel.is-active {
    display: flex;
  }

  .lcr-acc-panel.is-active .lcr-acc-body {
    overflow-y: visible;
  }

  .lcr-acc-stage {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    padding: 0.9rem;
    overflow: hidden;
  }

  .cr-comment-wrap {
    flex-direction: column;
    gap: 0.6rem;
    width: 100%;
    min-width: 0;
  }

  .cr-comment-card,
  .cr-mini-card,
  .cr-diff-box {
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .cr-file-pill {
    margin-left: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cr-finding-title,
  .cr-finding-desc {
    overflow-wrap: anywhere;
  }

  .cr-bot-icon {
    display: none;
  }

  .cr-mini-card {
    margin-left: 0;
  }

  .lcr-acc-controls {
    display: none;
  }
}
</style>
