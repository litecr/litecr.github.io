<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

const props = defineProps<{
  lang?: 'en' | 'zh';
}>();

const isZh = computed(() => props.lang === 'zh');

type Mode = 'worker' | 'direct';
const mode = ref<Mode>('worker');

const workerUrl = ref('');
const appName = ref('my-litecr-bot');
const orgSlug = ref('');
const includeActions = ref(true);
const formError = ref('');

interface ConvertedApp {
  id: number;
  slug: string;
  name: string;
  html_url: string;
  webhook_secret: string;
  pem: string;
}

const converting = ref(false);
const convertError = ref('');
const converted = ref<ConvertedApp | null>(null);
const copiedKey = ref('');

const STATE_KEY = 'litecr_manifest_state';

function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return u.origin;
  } catch {
    return '';
  }
}

const workerSetupHref = computed(() => {
  const origin = normalizeOrigin(workerUrl.value);
  return origin ? `${origin}/setup` : '';
});

function openWorkerSetup() {
  formError.value = '';
  const href = workerSetupHref.value;
  if (!href) {
    formError.value = isZh.value
      ? '请先输入有效的 Cloudflare Worker 域名（例如 litecr.your-name.workers.dev）。'
      : 'Enter a valid Cloudflare Worker URL first (e.g. litecr.your-name.workers.dev).';
    return;
  }
  window.open(href, '_blank', 'noopener,noreferrer');
}

function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function submitDirectManifest() {
  formError.value = '';
  const name = appName.value.trim();
  if (!name || name.length > 34) {
    formError.value = isZh.value
      ? 'GitHub App 名称需在 1–34 个字符之间。'
      : 'GitHub App name must be between 1 and 34 characters.';
    return;
  }
  const org = orgSlug.value.trim();
  if (org && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(org)) {
    formError.value = isZh.value
      ? 'Organization 名称格式无效。'
      : 'Invalid GitHub organization slug.';
    return;
  }
  const workerOrigin = normalizeOrigin(workerUrl.value);
  if (!workerOrigin) {
    formError.value = isZh.value
      ? '请先填写你的 Worker 域名（用于自动填入 Webhook URL）。'
      : 'Enter your Worker domain first so GitHub can prefill the Webhook URL.';
    return;
  }

  const state = randomHex(16);
  try {
    sessionStorage.setItem(STATE_KEY, state);
  } catch {
    // ignore storage errors
  }

  const callbackUrl = `${window.location.origin}${window.location.pathname}`;
  const permissions: Record<string, string> = {
    pull_requests: 'write',
    issues: 'write',
    checks: 'write',
    contents: 'write',
    metadata: 'read',
  };
  if (includeActions.value) permissions.actions = 'write';

  const manifest = {
    name,
    url: workerOrigin,
    hook_attributes: {
      url: `${workerOrigin}/webhook`,
      active: true,
    },
    redirect_url: callbackUrl,
    public: false,
    default_permissions: permissions,
    default_events: [
      'pull_request',
      'issue_comment',
      'pull_request_review_comment',
      'check_run',
    ],
  };

  const action = org
    ? `https://github.com/organizations/${encodeURIComponent(org)}/settings/apps/new?state=${encodeURIComponent(state)}`
    : `https://github.com/settings/apps/new?state=${encodeURIComponent(state)}`;

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;
  form.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = 'manifest';
  input.value = JSON.stringify(manifest);
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
}

onMounted(async () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  if (!code) return;

  mode.value = 'direct';
  const cleanUrl = `${window.location.pathname}${window.location.hash}`;
  window.history.replaceState({}, document.title, cleanUrl);

  let expectedState = '';
  try {
    expectedState = sessionStorage.getItem(STATE_KEY) || '';
    sessionStorage.removeItem(STATE_KEY);
  } catch {
    // ignore
  }

  if (!expectedState || !state || state !== expectedState) {
    convertError.value = isZh.value
      ? '安全状态校验（CSRF state）未通过或会话已过期，请重新点击创建。'
      : 'Invalid or expired setup state. Please restart the one-click creation flow.';
    return;
  }

  if (!/^[A-Za-z0-9_-]{1,200}$/.test(code)) {
    convertError.value = isZh.value
      ? 'GitHub 返回的授权码格式无效。'
      : 'Invalid manifest code returned by GitHub.';
    return;
  }

  converting.value = true;
  convertError.value = '';
  try {
    const res = await fetch(`https://api.github.com/app-manifests/${encodeURIComponent(code)}/conversions`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`GitHub API HTTP ${res.status}: ${text.slice(0, 200)}`);
    }
    const data = (await res.json()) as ConvertedApp;
    converted.value = data;
  } catch (err) {
    convertError.value = err instanceof Error ? err.message : String(err);
  } finally {
    converting.value = false;
  }
});

const wranglerSnippet = computed(() => {
  if (!converted.value) return '';
  return `"BOT_SLUG": "${converted.value.slug}",\n"GITHUB_APP_ID": "${converted.value.id}"`;
});

const secretCommands = computed(() => {
  if (!converted.value) return '';
  return [
    '# 1. Save the downloaded .pem private key, then run in worker/:',
    `npx wrangler secret put GITHUB_APP_PRIVATE_KEY < ${converted.value.slug}.private-key.pem`,
    '# 2. Paste your Webhook Secret when prompted:',
    'npx wrangler secret put GITHUB_WEBHOOK_SECRET',
    '# 3. Add a random RUNNER_TOKEN and your AI provider key:',
    'npx wrangler secret put RUNNER_TOKEN',
    'npx wrangler secret put ANTHROPIC_API_KEY   # or OPENAI_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY',
  ].join('\n');
});

function downloadPem() {
  if (!converted.value?.pem) return;
  const blob = new Blob([converted.value.pem], { type: 'application/x-pem-file' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${converted.value.slug || 'litecr'}.private-key.pem`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyVal(key: string, val: string) {
  try {
    await navigator.clipboard.writeText(val);
    copiedKey.value = key;
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = '';
    }, 1800);
  } catch {
    // ignore
  }
}
</script>

<template>
  <div class="am-root">
    <div class="am-head">
      <div>
        <div class="am-eyebrow">
          {{ isZh ? 'GITHUB APP MANIFEST · 一键预填全部权限与事件' : 'GITHUB APP MANIFEST · PRE-FILLED PERMISSIONS & EVENTS' }}
        </div>
        <h3>{{ isZh ? '一键创建你的 LiteCR GitHub App' : 'Create Your LiteCR GitHub App in One Click' }}</h3>
      </div>
      <div class="am-tabs" role="tablist">
        <button
          type="button"
          class="am-tab"
          :class="{ active: mode === 'worker' }"
          @click="mode = 'worker'"
        >
          {{ isZh ? '经由我的 Worker /setup（推荐）' : 'Via My Worker /setup (Recommended)' }}
        </button>
        <button
          type="button"
          class="am-tab"
          :class="{ active: mode === 'direct' }"
          @click="mode = 'direct'"
        >
          {{ isZh ? '浏览器直连 GitHub' : 'Direct from Browser' }}
        </button>
      </div>
    </div>

    <div v-if="converting" class="am-banner am-info">
      {{ isZh ? '正在直连 GitHub 兑换 App 凭证（仅在你的浏览器内存中处理）…' : 'Exchanging manifest code directly with GitHub in your browser…' }}
    </div>

    <div v-if="convertError" class="am-banner am-err">{{ convertError }}</div>

    <div v-if="converted" class="am-result">
      <div class="am-res-top">
        <span class="am-ok-badge">✓ {{ isZh ? 'GitHub App 创建成功' : 'GitHub App Created' }}</span>
        <a :href="`${converted.html_url}/installations/new`" target="_blank" rel="noopener noreferrer" class="am-install-link">
          {{ isZh ? '立即安装到仓库 →' : 'Install App on Repositories →' }}
        </a>
      </div>

      <p class="am-note">
        {{
          isZh
            ? '凭证仅存在于当前浏览器页面内存中，刷新即消失，请立即保存私钥与 Webhook Secret：'
            : 'Credentials live only in this browser tab and disappear on refresh. Save them now:'
        }}
      </p>

      <div class="am-kv-grid">
        <div class="am-kv">
          <span>BOT_SLUG</span>
          <code>{{ converted.slug }}</code>
        </div>
        <div class="am-kv">
          <span>GITHUB_APP_ID</span>
          <code>{{ converted.id }}</code>
        </div>
      </div>

      <div class="am-actions-row">
        <button type="button" class="am-btn-primary" @click="downloadPem">
          {{ isZh ? `下载私钥 (${converted.slug}.private-key.pem)` : `Download Private Key (${converted.slug}.private-key.pem)` }}
        </button>
        <button type="button" class="am-btn-sec" @click="copyVal('wh', converted.webhook_secret)">
          {{ copiedKey === 'wh' ? (isZh ? '已复制 Webhook Secret' : 'Copied Webhook Secret') : (isZh ? '复制 Webhook Secret' : 'Copy Webhook Secret') }}
        </button>
        <button type="button" class="am-btn-sec" @click="copyVal('vars', wranglerSnippet)">
          {{ copiedKey === 'vars' ? (isZh ? '已复制 vars' : 'Copied vars') : (isZh ? '复制 wrangler.jsonc vars' : 'Copy wrangler.jsonc vars') }}
        </button>
      </div>

      <pre class="am-code"><code>{{ secretCommands }}</code></pre>
    </div>

    <div v-else-if="mode === 'worker'" class="am-body">
      <p class="am-desc">
        {{
          isZh
            ? '零第三方经手：完成上方 Cloudflare Worker 部署（一键或 Wrangler CLI）后，打开你自己 Worker 的 /setup 页面。私钥和 Webhook Secret 全程只经过你自己的 Cloudflare Worker，且配置完成后 /setup 会自动 404 关闭。'
            : 'Zero third-party touch: once your Cloudflare Worker is deployed (1-click above or Wrangler CLI), open /setup on your own Worker. Credentials flow strictly between GitHub and your own Worker, and /setup auto-disables (404) as soon as secrets are set.'
        }}
      </p>
      <div class="am-inline-form">
        <input
          v-model="workerUrl"
          type="text"
          :placeholder="isZh ? 'https://litecr.<你的子域>.workers.dev' : 'https://litecr.<your-subdomain>.workers.dev'"
          @keyup.enter="openWorkerSetup"
        />
        <button type="button" class="am-btn-primary" @click="openWorkerSetup">
          {{ isZh ? '打开我的 /setup →' : 'Open My /setup →' }}
        </button>
      </div>
      <div v-if="formError" class="am-err-inline">{{ formError }}</div>
    </div>

    <div v-else class="am-body">
      <p class="am-desc">
        {{
          isZh
            ? '纯浏览器直连 GitHub App Manifest API（无任何后端服务器），自动预填 Pull requests / Issues / Checks / Contents 权限与 4 个 Webhook 事件。'
            : 'Pure client-side GitHub App Manifest flow (no backend server). Automatically prefills Pull requests, Issues, Checks, Contents permissions and all 4 webhook events.'
        }}
      </p>
      <div class="am-grid">
        <label class="am-field">
          <span>{{ isZh ? '你的 Worker 域名（用于 Webhook URL）' : 'Your Worker URL (for Webhook)' }}</span>
          <input v-model="workerUrl" type="text" placeholder="https://litecr.your-name.workers.dev" />
        </label>
        <label class="am-field">
          <span>{{ isZh ? 'GitHub App 名称（全站唯一，1–34 字符）' : 'GitHub App Name (globally unique, 1–34 chars)' }}</span>
          <input v-model="appName" type="text" maxlength="34" placeholder="my-litecr-bot" />
        </label>
        <label class="am-field">
          <span>{{ isZh ? 'Organization（可选，留空为个人账号）' : 'Organization Slug (optional; blank = personal)' }}</span>
          <input v-model="orgSlug" type="text" placeholder="my-org" />
        </label>
        <label class="am-check">
          <input v-model="includeActions" type="checkbox" />
          <span>{{ isZh ? '包含 Actions (write) 权限（用于免费 Actions 热池）' : 'Include Actions (write) permission (for GitHub Actions Warm Pool)' }}</span>
        </label>
      </div>
      <div class="am-actions-row">
        <button type="button" class="am-btn-primary" @click="submitDirectManifest">
          {{ isZh ? '前往 GitHub 一键创建 App →' : 'Create GitHub App on GitHub →' }}
        </button>
      </div>
      <div v-if="formError" class="am-err-inline">{{ formError }}</div>
    </div>
  </div>
</template>

<style scoped>
.am-root {
  margin: 1.5rem 0 2rem;
  padding: 1.35rem 1.45rem;
  border-radius: 16px;
  border: 1px solid rgba(6, 182, 212, 0.35);
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.06), rgba(16, 185, 129, 0.05));
}
.am-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.9rem;
  margin-bottom: 1rem;
}
.am-eyebrow {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--vp-c-accent, #0891b2);
  margin-bottom: 0.25rem;
}
.am-head h3 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 1.15rem;
}
.am-tabs {
  display: inline-flex;
  gap: 0.35rem;
  padding: 0.25rem;
  border-radius: 10px;
  background: var(--litecr-surface, rgba(148, 163, 184, 0.12));
  border: 1px solid var(--litecr-border, rgba(148, 163, 184, 0.25));
}
.am-tab {
  border: none;
  background: transparent;
  color: var(--litecr-muted, #64748b);
  padding: 0.38rem 0.72rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.am-desc {
  margin: 0 0 0.95rem;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--litecr-muted, #475569);
}
.am-inline-form {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}
.am-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0.85rem;
  margin-bottom: 1rem;
}
.am-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.84rem;
  font-weight: 600;
}
.am-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
  align-self: end;
  padding-bottom: 0.5rem;
}
.am-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
}
.am-btn-primary {
  border: none;
  border-radius: 10px;
  padding: 0.62rem 1.1rem;
  background: linear-gradient(135deg, #0891b2, #10b981);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
}
.am-btn-primary:hover {
  filter: brightness(1.06);
}
.am-err-inline {
  margin-top: 0.6rem;
  color: #ef4444;
  font-size: 0.85rem;
  font-weight: 600;
}
.am-banner {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-size: 0.88rem;
  margin-bottom: 0.85rem;
}
.am-info {
  background: rgba(6, 182, 212, 0.12);
  color: var(--vp-c-text, #0f172a);
}
.am-err {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}
.am-result {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.am-res-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
}
.am-ok-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.16);
  color: var(--litecr-good, #059669);
  font-weight: 700;
  font-size: 0.84rem;
}
.am-install-link {
  font-weight: 700;
  font-size: 0.9rem;
}
.am-note {
  margin: 0;
  font-size: 0.86rem;
  color: var(--litecr-muted, #64748b);
}
.am-kv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.7rem;
}
.am-inline-form input,
.am-field input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  flex: 1;
  padding: 0.62rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--litecr-border, #cbd5e1);
  background: var(--litecr-surface-alt, #ffffff);
  color: var(--litecr-ink, #0f172a);
  font-size: 0.9rem;
}
.am-inline-form input {
  min-width: 240px;
}
.am-tab.active {
  background: var(--litecr-surface-alt, #ffffff);
  color: var(--litecr-ink, #0f172a);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
}
.am-btn-sec {
  border: 1px solid var(--litecr-border, #cbd5e1);
  border-radius: 10px;
  padding: 0.56rem 0.95rem;
  background: var(--litecr-surface-alt, #ffffff);
  color: var(--litecr-ink, #0f172a);
  font-weight: 600;
  font-size: 0.84rem;
  cursor: pointer;
}
.am-kv {
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--litecr-border, #cbd5e1);
  background: var(--litecr-surface-alt, #ffffff);
  color: var(--litecr-ink, #0f172a);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.am-inline-form input::placeholder,
.am-field input::placeholder {
  color: var(--litecr-muted, #94a3b8);
  opacity: 0.75;
}
.am-kv span {
  font-size: 0.74rem;
  color: var(--litecr-muted, #64748b);
  font-weight: 700;
}
.am-code {
  margin: 0;
  padding: 0.85rem 1rem;
  border-radius: 10px;
  overflow-x: auto;
  font-size: 0.82rem;
}
</style>
