<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
  embedded?: boolean;
}>();

const isZh = computed(() => props.lang === 'zh');
const range = ref<'7d' | '30d' | '90d'>('30d');

const datasets = {
  '7d': {
    prs: '9',
    prsSubEn: '8 merged · 1 open',
    prsSubZh: '8 合并 · 1 开放',
    clean: '78%',
    cleanSubEn: '1.44 avg rounds',
    cleanSubZh: '平均 1.44 轮',
    quality: '91',
    qualitySubEn: 'Avg 1.4h to merge',
    qualitySubZh: '平均 1.4h 合并',
    bars: [
      { label: 'Mon', clean: 2, block: 0 },
      { label: 'Tue', clean: 1, block: 1 },
      { label: 'Wed', clean: 1, block: 0 },
      { label: 'Thu', clean: 2, block: 0 },
      { label: 'Fri', clean: 1, block: 1 },
      { label: 'Sat', clean: 0, block: 0 },
      { label: 'Sun', clean: 1, block: 0 },
    ],
    grades: [
      { label: 'A', pct: 78, count: 7, tone: 'good' },
      { label: 'B', pct: 22, count: 2, tone: 'accent' },
      { label: 'C', pct: 0, count: 0, tone: 'warn' },
      { label: 'D', pct: 0, count: 0, tone: 'bad' },
    ],
  },
  '30d': {
    prs: '24',
    prsSubEn: '21 merged · 3 open',
    prsSubZh: '21 合并 · 3 开放',
    clean: '71%',
    cleanSubEn: '1.63 avg rounds',
    cleanSubZh: '平均 1.63 轮',
    quality: '89',
    qualitySubEn: 'Avg 1.8h to merge',
    qualitySubZh: '平均 1.8h 合并',
    bars: [
      { label: 'W1', clean: 3, block: 1 },
      { label: 'W2', clean: 2, block: 2 },
      { label: 'W3', clean: 4, block: 1 },
      { label: 'W4', clean: 3, block: 1 },
      { label: 'W5', clean: 2, block: 1 },
      { label: 'W6', clean: 3, block: 1 },
      { label: 'W7', clean: 4, block: 0 },
    ],
    grades: [
      { label: 'A', pct: 63, count: 15, tone: 'good' },
      { label: 'B', pct: 25, count: 6, tone: 'accent' },
      { label: 'C', pct: 8, count: 2, tone: 'warn' },
      { label: 'D', pct: 4, count: 1, tone: 'bad' },
    ],
  },
  '90d': {
    prs: '68',
    prsSubEn: '64 merged · 4 open',
    prsSubZh: '64 合并 · 4 开放',
    clean: '69%',
    cleanSubEn: '1.71 avg rounds',
    cleanSubZh: '平均 1.71 轮',
    quality: '87',
    qualitySubEn: 'Avg 2.1h to merge',
    qualitySubZh: '平均 2.1h 合并',
    bars: [
      { label: 'Sep', clean: 7, block: 4 },
      { label: 'Oct', clean: 9, block: 3 },
      { label: 'Nov', clean: 11, block: 4 },
      { label: 'W1', clean: 6, block: 2 },
      { label: 'W2', clean: 5, block: 3 },
      { label: 'W3', clean: 8, block: 2 },
      { label: 'W4', clean: 10, block: 2 },
    ],
    grades: [
      { label: 'A', pct: 59, count: 40, tone: 'good' },
      { label: 'B', pct: 26, count: 18, tone: 'accent' },
      { label: 'C', pct: 12, count: 8, tone: 'warn' },
      { label: 'D', pct: 3, count: 2, tone: 'bad' },
    ],
  },
} as const;

const current = computed(() => datasets[range.value]);

const maxBar = computed(() =>
  Math.max(1, ...current.value.bars.map((b) => b.clean + b.block)),
);

const rows = computed(() =>
  isZh.value
    ? [
        {
          repo: 'litecr/litecr#33',
          title: 'PR 审查统计与质量评级看板',
          cpx: 'C4/5 AI',
          cpxTone: 'warn',
          rounds: '2 轮',
          verdict: 'clean',
          verdictTone: 'good',
          grade: 'A',
          score: 95,
        },
        {
          repo: 'web-player#118',
          title: '修复 HLS 分片缓冲竞态条件',
          cpx: 'C5/5 AI',
          cpxTone: 'warn',
          rounds: '3 轮',
          verdict: '已修复',
          verdictTone: 'accent',
          grade: 'B',
          score: 78,
        },
        {
          repo: 'surf#44',
          title: '优化标签页状态序列化性能',
          cpx: 'C2/5 AI',
          cpxTone: 'accent',
          rounds: '1 轮',
          verdict: 'clean',
          verdictTone: 'good',
          grade: 'A',
          score: 100,
        },
      ]
    : [
        {
          repo: 'litecr/litecr#33',
          title: 'Add PR review analytics & grades',
          cpx: 'C4/5 AI',
          cpxTone: 'warn',
          rounds: '2r',
          verdict: 'clean',
          verdictTone: 'good',
          grade: 'A',
          score: 95,
        },
        {
          repo: 'web-player#118',
          title: 'Fix race condition in HLS buffer',
          cpx: 'C5/5 AI',
          cpxTone: 'warn',
          rounds: '3r',
          verdict: 'fixed',
          verdictTone: 'accent',
          grade: 'B',
          score: 78,
        },
        {
          repo: 'surf#44',
          title: 'Optimize tab snapshot serialization',
          cpx: 'C2/5 AI',
          cpxTone: 'accent',
          rounds: '1r',
          verdict: 'clean',
          verdictTone: 'good',
          grade: 'A',
          score: 100,
        },
      ],
);
</script>

<template>
  <div
    class="hap-shell"
    :class="{ 'is-embedded': props.embedded }"
    role="region"
    :aria-label="isZh ? 'LiteCR PR 统计分析预览' : 'LiteCR PR Analytics Preview'"
  >
    <!-- Window chrome (standalone) / compact filter bar (embedded) -->
    <div v-if="!props.embedded" class="hap-bar">
      <div class="hap-dots" aria-hidden="true">
        <span class="hap-dot d-r" />
        <span class="hap-dot d-y" />
        <span class="hap-dot d-g" />
      </div>
      <div class="hap-title">
        <strong>LiteCR</strong>
        <span class="hap-sep">/</span>
        <span>{{ isZh ? 'Analytics 看板' : 'admin · Analytics' }}</span>
      </div>
      <div class="hap-ranges" role="tablist">
        <button
          v-for="r in (['7d', '30d', '90d'] as const)"
          :key="r"
          type="button"
          class="hap-range"
          :class="{ active: range === r }"
          @click="range = r"
        >
          {{ r }}
        </button>
      </div>
    </div>

    <div class="hap-body">
      <div v-if="props.embedded" class="hap-embed-toolbar">
        <span class="hap-embed-meta">
          <strong>{{ isZh ? '全部仓库' : 'All repositories' }}</strong>
          <span>·</span>
          <span>{{ isZh ? '可解释 PR 质量评级' : 'Explainable PR quality grades' }}</span>
        </span>
        <div class="hap-ranges" role="tablist">
          <button
            v-for="r in (['7d', '30d', '90d'] as const)"
            :key="r"
            type="button"
            class="hap-range"
            :class="{ active: range === r }"
            @click="range = r"
          >
            {{ r }}
          </button>
        </div>
      </div>
      <!-- KPI strip -->
      <div class="hap-kpis">
        <div class="hap-kpi">
          <span class="hap-kpi-label">{{ isZh ? '已审 PR' : 'REVIEWED PRS' }}</span>
          <strong class="hap-kpi-val">{{ current.prs }}</strong>
          <span class="hap-kpi-sub">{{ isZh ? current.prsSubZh : current.prsSubEn }}</span>
        </div>
        <div class="hap-kpi">
          <span class="hap-kpi-label">{{ isZh ? '首轮通过率' : 'FIRST-PASS CLEAN' }}</span>
          <strong class="hap-kpi-val is-good">{{ current.clean }}</strong>
          <span class="hap-kpi-sub">{{ isZh ? current.cleanSubZh : current.cleanSubEn }}</span>
        </div>
        <div class="hap-kpi">
          <span class="hap-kpi-label">{{ isZh ? '平均质量分' : 'AVG QUALITY' }}</span>
          <strong class="hap-kpi-val">{{ current.quality }}<small>/100</small></strong>
          <span class="hap-kpi-sub">{{ isZh ? current.qualitySubZh : current.qualitySubEn }}</span>
        </div>
      </div>

      <!-- Charts row -->
      <div class="hap-charts">
        <div class="hap-card">
          <div class="hap-card-head">
            <span>{{ isZh ? 'PR 吞吐与首轮通过' : 'Throughput & First-Pass' }}</span>
            <span class="hap-legend">
              <i class="lg-clean" />{{ isZh ? '通过' : 'Clean' }}
              <i class="lg-block" />{{ isZh ? '阻断' : 'Blocking' }}
            </span>
          </div>
          <div class="hap-bars" aria-hidden="true">
            <div v-for="b in current.bars" :key="b.label" class="hap-bar-col">
              <div class="hap-bar-track">
                <div
                  v-if="b.block > 0"
                  class="hap-seg seg-block"
                  :style="{ height: `${Math.round((b.block / maxBar) * 100)}%` }"
                />
                <div
                  v-if="b.clean > 0"
                  class="hap-seg seg-clean"
                  :style="{ height: `${Math.round((b.clean / maxBar) * 100)}%` }"
                />
              </div>
              <span class="hap-bar-lbl">{{ b.label }}</span>
            </div>
          </div>
        </div>

        <div class="hap-card">
          <div class="hap-card-head">
            <span>{{ isZh ? '质量评级分布' : 'Quality Grades' }}</span>
            <span class="hap-pill-live"><i />{{ isZh ? '可解释评分' : 'Explainable' }}</span>
          </div>
          <div class="hap-grades">
            <div v-for="g in current.grades" :key="g.label" class="hap-grade-row">
              <span class="hap-grade-badge" :class="`tone-${g.tone}`">{{ g.label }}</span>
              <div class="hap-meter">
                <div
                  class="hap-meter-fill"
                  :class="`tone-${g.tone}`"
                  :style="{ width: `${g.pct}%` }"
                />
              </div>
              <span class="hap-grade-cnt">{{ g.count }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- PR Quality rows -->
      <div class="hap-list">
        <div class="hap-list-head">
          <span>{{ isZh ? '近期 PR 复杂度与审查轮次' : 'Recent PR Complexity & Rounds' }}</span>
          <span class="hap-fix-pill">{{ isZh ? '修复率 86% · 误报 6%' : 'Fix 86% · FP 6%' }}</span>
        </div>
        <div v-for="row in rows" :key="row.repo" class="hap-row">
          <div class="hap-row-main">
            <span class="hap-row-title">{{ row.title }}</span>
            <span class="hap-row-repo">{{ row.repo }}</span>
          </div>
          <span class="hap-chip" :class="`tone-${row.cpxTone}`">{{ row.cpx }}</span>
          <span class="hap-rounds">{{ row.rounds }} · <em :class="`tone-${row.verdictTone}`">{{ row.verdict }}</em></span>
          <span class="hap-score">
            <b class="hap-grade-sm" :class="row.grade === 'A' ? 'tone-good' : 'tone-accent'">{{ row.grade }}</b>
            {{ row.score }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hap-shell {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  border-radius: 16px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  box-shadow:
    0 20px 50px -18px rgba(8, 145, 178, 0.22),
    0 4px 16px -4px rgba(15, 23, 42, 0.08);
  overflow: hidden;
  text-align: left;
  color: var(--litecr-ink);
  font-family: var(--vp-font-family-base, system-ui, -apple-system, sans-serif);
}

.hap-shell.is-embedded {
  max-width: none;
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.hap-shell.is-embedded .hap-body {
  padding: 0;
  gap: 0.62rem;
}

.hap-embed-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.hap-embed-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  color: var(--litecr-muted);
}

.hap-embed-meta strong {
  color: var(--litecr-ink);
}

.hap-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.62rem 0.9rem;
  background: var(--litecr-surface);
  border-bottom: 1px solid var(--litecr-border);
}

.hap-dots {
  display: flex;
  align-items: center;
  gap: 0.34rem;
}

.hap-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.d-r { background: #f87171; }
.d-y { background: #fbbf24; }
.d-g { background: #34d399; }

.hap-title {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  color: var(--litecr-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hap-title strong {
  color: var(--litecr-ink);
  font-weight: 700;
}

.hap-sep {
  opacity: 0.45;
}

.hap-ranges {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border-radius: 7px;
  background: var(--litecr-surface-alt);
  border: 1px solid var(--litecr-border);
  flex-shrink: 0;
}

.hap-range {
  border: none;
  background: transparent;
  color: var(--litecr-muted);
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.16rem 0.42rem;
  border-radius: 5px;
  cursor: pointer;
  line-height: 1.2;
}

.hap-range.active {
  background: var(--vp-c-accent-bg);
  color: #ffffff;
}

.hap-body {
  padding: 0.8rem 0.85rem 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.68rem;
}

.hap-kpis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.55rem;
}

.hap-kpi {
  padding: 0.55rem 0.65rem;
  border-radius: 10px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.hap-kpi-label {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--litecr-muted);
}

.hap-kpi-val {
  font-size: 1.15rem;
  line-height: 1.15;
  font-weight: 800;
  color: var(--litecr-ink);
}

.hap-kpi-val small {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--litecr-muted);
  margin-left: 1px;
}

.hap-kpi-val.is-good {
  color: var(--litecr-good);
}

.hap-kpi-sub {
  font-size: 0.66rem;
  color: var(--litecr-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hap-charts {
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  gap: 0.55rem;
}

.hap-card {
  padding: 0.6rem 0.68rem;
  border-radius: 10px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  display: flex;
  flex-direction: column;
  gap: 0.48rem;
}

.hap-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--litecr-ink);
}

.hap-legend {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  font-size: 0.62rem;
  font-weight: 500;
  color: var(--litecr-muted);
}

.hap-legend i {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 2px;
}

.lg-clean { background: #10b981; }
.lg-block { background: #f59e0b; margin-left: 4px; }

.hap-pill-live {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.62rem;
  font-weight: 600;
  color: var(--vp-c-accent);
}

.hap-pill-live i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--vp-c-accent);
}

.hap-bars {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.32rem;
  height: 68px;
  align-items: end;
  padding-top: 0.15rem;
}

.hap-bar-col {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.hap-bar-track {
  width: 100%;
  max-width: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 1.5px;
}

.hap-seg {
  width: 100%;
  border-radius: 3px;
  min-height: 4px;
  transition: height 0.25s ease;
}

.seg-clean { background: linear-gradient(180deg, #10b981, #059669); }
.seg-block { background: linear-gradient(180deg, #fbbf24, #d97706); }

.hap-bar-lbl {
  font-size: 0.58rem;
  color: var(--litecr-muted);
  font-family: var(--font-family-code, ui-monospace, monospace);
}

.hap-grades {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  justify-content: center;
  flex: 1;
}

.hap-grade-row {
  display: grid;
  grid-template-columns: 18px 1fr 18px;
  align-items: center;
  gap: 0.4rem;
}

.hap-grade-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 16px;
  border-radius: 4px;
  font-size: 0.65rem;
  font-weight: 800;
}

.hap-meter {
  height: 6px;
  border-radius: 999px;
  background: var(--litecr-border);
  overflow: hidden;
}

.hap-meter-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.hap-grade-cnt {
  font-size: 0.66rem;
  color: var(--litecr-muted);
  text-align: right;
  font-family: var(--font-family-code, ui-monospace, monospace);
}

.hap-list {
  border-radius: 10px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  overflow: hidden;
}

.hap-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.45rem 0.68rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--litecr-ink);
}

.hap-fix-pill {
  font-size: 0.62rem;
  font-weight: 600;
  color: var(--litecr-good);
  background: rgba(16, 185, 129, 0.12);
  padding: 0.1rem 0.42rem;
  border-radius: 999px;
}

.hap-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto auto;
  align-items: center;
  gap: 0.45rem;
  padding: 0.44rem 0.68rem;
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.7rem;
}

.hap-row:last-child {
  border-bottom: none;
}

.hap-row-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.hap-row-title {
  font-weight: 600;
  color: var(--litecr-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hap-row-repo {
  font-size: 0.62rem;
  color: var(--vp-c-accent);
  font-family: var(--font-family-code, ui-monospace, monospace);
}

.hap-chip {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.12rem 0.36rem;
  border-radius: 5px;
  white-space: nowrap;
}

.hap-rounds {
  font-size: 0.64rem;
  color: var(--litecr-muted);
  white-space: nowrap;
}

.hap-rounds em {
  font-style: normal;
  font-weight: 700;
}

.hap-score {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--litecr-ink);
  font-family: var(--font-family-code, ui-monospace, monospace);
  white-space: nowrap;
}

.hap-grade-sm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  font-size: 0.64rem;
  font-weight: 800;
}

.hap-grade-badge.tone-good,
.hap-grade-sm.tone-good,
.hap-chip.tone-good {
  background: rgba(16, 185, 129, 0.15);
  color: var(--litecr-good);
}

.hap-grade-badge.tone-accent,
.hap-grade-sm.tone-accent,
.hap-chip.tone-accent {
  background: var(--vp-c-accent-soft);
  color: var(--vp-c-accent);
}

.hap-grade-badge.tone-warn,
.hap-chip.tone-warn {
  background: rgba(245, 158, 11, 0.16);
  color: var(--litecr-warn);
}

.hap-grade-badge.tone-bad {
  background: rgba(239, 68, 68, 0.14);
  color: #ef4444;
}

.hap-meter-fill.tone-good { background: #10b981; }
.hap-meter-fill.tone-accent { background: #06b6d4; }
.hap-meter-fill.tone-warn { background: #f59e0b; }
.hap-meter-fill.tone-bad { background: #ef4444; }

em.tone-good { color: var(--litecr-good); }
em.tone-accent { color: var(--vp-c-accent); }

@media (max-width: 520px) {
  .hap-kpis {
    gap: 0.4rem;
  }

  .hap-kpi {
    padding: 0.48rem 0.5rem;
  }

  .hap-kpi-sub {
    font-size: 0.59rem;
  }

  .hap-charts {
    grid-template-columns: 1fr;
  }

  .hap-rounds {
    display: none;
  }
}
</style>
