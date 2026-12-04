<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
}>();

const isZh = computed(() => props.lang === 'zh');

type ProviderPreset = 'cascade-hybrid' | 'actions-split-pool' | 'self-hosted' | 'worker-only';

const botSlug = ref('my-litecr-bot');
const appId = ref('123456');
const workerDomain = ref('litecr.example.com');
const authors = ref('your-github-login');
const preset = ref<ProviderPreset>('cascade-hybrid');
const publicRunnerRepo = ref('your-org/litecr-public-runner');
const privateRunnerRepo = ref('your-org/litecr-private-runner');
const reviewModel = ref('anthropic:claude-sonnet-5-5');
const verifyMode = ref<'off' | 'blocking' | 'all'>('all');
const verifyModel = ref('openai:gpt-5');
const diagramMode = ref<'off' | 'auto' | 'always'>('auto');
const checkMode = ref<'info' | 'strict' | 'full' | 'off'>('full');
const copiedKey = ref('');

const providerObj = computed(() => {
  switch (preset.value) {
    case 'worker-only':
      return {
        type: 'worker',
        model: reviewModel.value.trim() || 'google:gemini-2.5-flash',
        maxConcurrency: 2,
        maxDiffKB: 300,
      };
    case 'self-hosted':
      return { type: 'self-hosted', offlineAfter: 60 };
    case 'actions-split-pool':
      return {
        type: 'cascade',
        after: 180,
        providers: [
          {
            type: 'github-actions',
            repo: publicRunnerRepo.value.trim() || 'your-org/litecr-public-runner',
            visibility: 'public',
            maxConcurrency: 2,
            pool: { idleTimeoutSec: 300, maxRuntimeSec: 2700, minIdle: 1 },
          },
          {
            type: 'github-actions',
            repo: privateRunnerRepo.value.trim() || 'your-org/litecr-private-runner',
            visibility: 'private',
            maxConcurrency: 2,
            pool: { idleTimeoutSec: 180, maxRuntimeSec: 2700, minIdle: 0 },
          },
        ],
      };
    case 'cascade-hybrid':
    default:
      return {
        type: 'cascade',
        after: 180,
        providers: [
          { type: 'self-hosted', offlineAfter: 60 },
          {
            type: 'github-actions',
            repo: publicRunnerRepo.value.trim() || 'your-org/litecr-public-runner',
            visibility: 'public',
            maxConcurrency: 2,
            pool: true,
          },
          {
            type: 'github-actions',
            repo: privateRunnerRepo.value.trim() || 'your-org/litecr-private-runner',
            visibility: 'private',
            maxConcurrency: 2,
            pool: true,
          },
          { type: 'worker', model: 'google:gemini-2.5-flash' },
        ],
      };
  }
});

const wranglerJson = computed(() => {
  const vars: Record<string, string> = {
    BOT_SLUG: botSlug.value.trim() || 'my-litecr-bot',
    GITHUB_APP_ID: appId.value.trim() || '123456',
    REVIEW_AUTHORS: authors.value.trim(),
    CHECK: checkMode.value,
    PROVIDER: JSON.stringify(providerObj.value),
  };
  if (diagramMode.value !== 'off' && preset.value !== 'worker-only') {
    vars.DIAGRAMS = 'on';
    vars.DIAGRAM_BRANCH = 'pr-review-bot-assets';
  }
  const doc = {
    name: 'litecr-worker',
    main: 'src/index.ts',
    compatibility_date: '2026-11-01',
    workers_dev: false,
    routes: [{ pattern: workerDomain.value.trim() || 'litecr.example.com', custom_domain: true }],
    durable_objects: { bindings: [{ name: 'HUB', class_name: 'Hub' }] },
    migrations: [{ tag: 'v1', new_sqlite_classes: ['Hub'] }],
    triggers: { crons: ['*/15 * * * *'] },
    vars,
  };
  return JSON.stringify(doc, null, 2);
});

const requiredKeyEnv = computed(() => {
  const specs = [reviewModel.value, verifyMode.value !== 'off' ? verifyModel.value : ''];
  const keys = new Set<string>();
  for (const raw of specs) {
    const s = raw.trim().toLowerCase();
    if (!s) continue;
    if (s.startsWith('openai:')) keys.add('OPENAI_API_KEY');
    else if (s.startsWith('google:')) keys.add('GOOGLE_GENERATIVE_AI_API_KEY');
    else if (s.startsWith('compatible:')) {
      keys.add('MODEL_API_KEY');
      keys.add('MODEL_BASE_URL');
    } else keys.add('ANTHROPIC_API_KEY');
  }
  return Array.from(keys);
});

const dockerCommand = computed(() => {
  const lines = [
    'docker run -d --name litecr-runner --restart unless-stopped \\',
    `  -e WORKER_URL=https://${workerDomain.value.trim() || 'litecr.example.com'} \\`,
    '  -e RUNNER_TOKEN="$RUNNER_TOKEN" \\',
    `  -e BOT_SLUG=${botSlug.value.trim() || 'my-litecr-bot'} \\`,
    `  -e REVIEW_MODEL=${reviewModel.value.trim() || 'anthropic:claude-sonnet-5-5'} \\`,
  ];
  if (authors.value.trim()) lines.push(`  -e REVIEW_AUTHORS=${authors.value.trim()} \\`);
  if (verifyMode.value !== 'off') {
    lines.push(`  -e REVIEW_VERIFY=${verifyMode.value} \\`);
    if (verifyModel.value.trim()) lines.push(`  -e REVIEW_VERIFY_MODEL=${verifyModel.value.trim()} \\`);
  }
  if (diagramMode.value !== 'off') lines.push(`  -e REVIEW_DIAGRAM=${diagramMode.value} \\`);
  for (const k of requiredKeyEnv.value) {
    lines.push(`  -e ${k}="$${k}" \\`);
  }
  lines.push('  litecr');
  return lines.join('\n');
});

const repoConfigYaml = computed(() => {
  const lines = [
    '# Optional: commit to .github/review-bot.yml on your default branch',
    'auto_review:',
    '  enabled: true',
    '  ignore_labels: ["wip", "no-review"]',
    '',
    'path_filters:',
    '  - "!**/package-lock.json"',
    '  - "!dist/**"',
    '',
    'path_instructions:',
    '  - path: "src/auth/**"',
    '    instructions: "Verify authorization and tenant isolation on every endpoint."',
  ];
  if (verifyMode.value !== 'off') lines.push('', `verify: ${verifyMode.value}`);
  if (diagramMode.value !== 'off') lines.push(`diagram: ${diagramMode.value}`);
  return lines.join('\n');
});

async function copyText(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copiedKey.value = key;
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = '';
    }, 1800);
  } catch {
    // ignore clipboard restrictions
  }
}
</script>

<template>
  <div class="cg-root">
    <div class="cg-grid">
      <div class="cg-panel">
        <h3>{{ isZh ? '1. 基础与调度参数' : '1. Deployment Settings' }}</h3>

        <label class="cg-field">
          <span>{{ isZh ? '调度拓扑（PROVIDER 预设）' : 'Provider Topology' }}</span>
          <select v-model="preset">
            <option value="cascade-hybrid">
              {{ isZh ? 'Cascade：自托管优先 → 公开/私有 Actions 池 → Worker 兜底' : 'Cascade: Self-Hosted → Public/Private Actions Pools → Worker' }}
            </option>
            <option value="actions-split-pool">
              {{ isZh ? '免费 Actions Warm Pool（公开/私有隔离双池）' : 'Free GitHub Actions Warm Pool (Public / Private Split)' }}
            </option>
            <option value="self-hosted">
              {{ isZh ? '纯自托管 / GCE e2-micro 容器（WebSocket）' : 'Self-Hosted / GCE e2-micro Container (WebSocket)' }}
            </option>
            <option value="worker-only">
              {{ isZh ? '零服务器：仅 Cloudflare Worker 内直审' : 'Zero-Server: Cloudflare Worker Only' }}
            </option>
          </select>
        </label>

        <div class="cg-row">
          <label class="cg-field">
            <span>BOT_SLUG</span>
            <input v-model="botSlug" type="text" placeholder="my-litecr-bot" />
          </label>
          <label class="cg-field">
            <span>GITHUB_APP_ID</span>
            <input v-model="appId" type="text" placeholder="123456" />
          </label>
        </div>

        <div class="cg-row">
          <label class="cg-field">
            <span>{{ isZh ? 'Worker 域名' : 'Worker Domain' }}</span>
            <input v-model="workerDomain" type="text" placeholder="litecr.example.com" />
          </label>
          <label class="cg-field">
            <span>REVIEW_AUTHORS</span>
            <input v-model="authors" type="text" :placeholder="isZh ? '留空表示全部作者' : 'empty = everyone'" />
          </label>
        </div>

        <div v-if="preset === 'cascade-hybrid' || preset === 'actions-split-pool'" class="cg-row">
          <label class="cg-field">
            <span>{{ isZh ? '公开 Actions Runner 仓库' : 'Public Actions Runner Repo' }}</span>
            <input v-model="publicRunnerRepo" type="text" />
          </label>
          <label class="cg-field">
            <span>{{ isZh ? '私有 Actions Runner 仓库' : 'Private Actions Runner Repo' }}</span>
            <input v-model="privateRunnerRepo" type="text" />
          </label>
        </div>

        <div class="cg-row">
          <label class="cg-field">
            <span>REVIEW_MODEL</span>
            <input v-model="reviewModel" type="text" placeholder="anthropic:claude-sonnet-5-5" />
          </label>
          <label class="cg-field">
            <span>CHECK {{ isZh ? '模式' : 'Mode' }}</span>
            <select v-model="checkMode">
              <option value="full">full (strict + APPROVE / REQUEST_CHANGES)</option>
              <option value="strict">strict (fail Check on blocking)</option>
              <option value="info">info (informational Check)</option>
              <option value="off">off (comments only)</option>
            </select>
          </label>
        </div>

        <div v-if="preset !== 'worker-only'" class="cg-row">
          <label class="cg-field">
            <span>REVIEW_VERIFY</span>
            <select v-model="verifyMode">
              <option value="all">all ({{ isZh ? '核查全部 finding' : 'verify all findings' }})</option>
              <option value="blocking">blocking ({{ isZh ? '仅核查阻塞项' : 'blocking only' }})</option>
              <option value="off">off</option>
            </select>
          </label>
          <label class="cg-field">
            <span>REVIEW_VERIFY_MODEL</span>
            <input v-model="verifyModel" type="text" :disabled="verifyMode === 'off'" placeholder="openai:gpt-5" />
          </label>
        </div>

        <label v-if="preset !== 'worker-only'" class="cg-field">
          <span>REVIEW_DIAGRAM ({{ isZh ? 'PR 可视化架构图' : 'Visual PR Diagrams' }})</span>
          <select v-model="diagramMode">
            <option value="auto">auto ({{ isZh ? '跳过微小改动' : 'skip trivial diffs' }})</option>
            <option value="always">always</option>
            <option value="off">off</option>
          </select>
        </label>
      </div>

      <div class="cg-outputs">
        <div class="cg-code-card">
          <div class="cg-code-head">
            <span>worker/wrangler.jsonc</span>
            <button type="button" @click="copyText('wrangler', wranglerJson)">
              {{ copiedKey === 'wrangler' ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制' : 'Copy') }}
            </button>
          </div>
          <pre><code>{{ wranglerJson }}</code></pre>
        </div>

        <div v-if="preset === 'self-hosted' || preset === 'cascade-hybrid'" class="cg-code-card">
          <div class="cg-code-head">
            <span>{{ isZh ? 'Self-Hosted / GCE e2-micro Docker 启动命令' : 'Self-Hosted / GCE e2-micro Docker Command' }}</span>
            <button type="button" @click="copyText('docker', dockerCommand)">
              {{ copiedKey === 'docker' ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制' : 'Copy') }}
            </button>
          </div>
          <pre><code>{{ dockerCommand }}</code></pre>
        </div>

        <div class="cg-code-card">
          <div class="cg-code-head">
            <span>.github/review-bot.yml ({{ isZh ? '可选仓库配置' : 'Optional Repo Config' }})</span>
            <button type="button" @click="copyText('repo', repoConfigYaml)">
              {{ copiedKey === 'repo' ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制' : 'Copy') }}
            </button>
          </div>
          <pre><code>{{ repoConfigYaml }}</code></pre>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cg-root {
  margin-top: 1.25rem;
}

.cg-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

.cg-panel {
  background: var(--litecr-surface);
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  padding: 1.25rem 1.35rem;
}

.cg-panel h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.05rem;
}

.cg-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.cg-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.9rem;
}

.cg-field span {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--litecr-muted);
}

.cg-field input,
.cg-field select {
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  color: inherit;
  font-size: 0.9rem;
  font-family: inherit;
}

.cg-field input:focus,
.cg-field select:focus {
  outline: none;
  border-color: var(--vp-c-accent);
}

.cg-outputs {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cg-code-card {
  border: 1px solid var(--litecr-border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--litecr-surface-alt);
}

.cg-code-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.95rem;
  background: var(--litecr-surface);
  border-bottom: 1px solid var(--litecr-border);
  font-size: 0.84rem;
  font-weight: 600;
  font-family: var(--font-family-code, ui-monospace, monospace);
}

.cg-code-head button {
  padding: 0.25rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface-alt);
  color: inherit;
  font-size: 0.8rem;
  cursor: pointer;
}

.cg-code-head button:hover {
  border-color: var(--vp-c-accent);
  color: var(--vp-c-accent);
}

.cg-code-card pre {
  margin: 0 !important;
  padding: 0.95rem 1rem !important;
  overflow-x: auto;
  background: transparent !important;
  font-size: 0.84rem;
  line-height: 1.55;
}

.cg-code-card code {
  background: transparent !important;
  color: inherit !important;
}

@media (max-width: 680px) {
  .cg-row {
    grid-template-columns: 1fr;
  }
}
</style>
