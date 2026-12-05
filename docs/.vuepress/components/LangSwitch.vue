<script setup lang="ts">
import { computed } from 'vue';
import { RouteLink, useRoute } from 'vuepress/client';

const route = useRoute();

const isZh = computed(
  () => route.path === '/zh' || route.path.startsWith('/zh/'),
);

const targetPath = computed(() => {
  const path = route.path || '/';
  const hash = route.hash || '';
  if (isZh.value) {
    const stripped = path.replace(/^\/zh(?=\/|$)/, '') || '/';
    return `${stripped}${hash}`;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `/zh${normalized}${hash}`;
});

const ariaLabel = computed(() =>
  isZh.value ? 'Switch to English' : '切换到简体中文',
);
</script>

<template>
  <RouteLink
    :to="targetPath"
    class="litecr-lang-switch"
    :aria-label="ariaLabel"
    :title="ariaLabel"
  >
    <span class="ls-opt" :class="{ active: !isZh }">EN</span>
    <span class="ls-sep" aria-hidden="true">/</span>
    <span class="ls-opt" :class="{ active: isZh }">中</span>
  </RouteLink>
</template>

<style scoped>
.litecr-lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 0.22rem;
  height: 1.75rem;
  padding: 0 0.55rem;
  margin-inline: 0.35rem 0.1rem;
  border-radius: 999px;
  border: 1px solid var(--litecr-border);
  background: var(--litecr-surface);
  text-decoration: none;
  font-size: 0.76rem;
  font-weight: 600;
  line-height: 1;
  color: var(--litecr-muted);
  transition:
    border-color 0.2s,
    background-color 0.2s,
    color 0.2s;
  flex-shrink: 0;
}

.litecr-lang-switch:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.ls-opt {
  color: var(--litecr-muted);
  transition: color 0.2s;
}

.ls-opt.active {
  color: var(--vp-c-brand-1);
  font-weight: 700;
}

.ls-sep {
  opacity: 0.45;
  font-weight: 400;
}

@media (min-width: 48rem) {
  .litecr-lang-switch {
    margin-inline: 0.9rem 0;
  }
}
</style>
