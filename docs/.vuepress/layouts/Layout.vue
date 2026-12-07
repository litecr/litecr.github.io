<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vuepress/client';
import DefaultTheme from '@vuepress/theme-default/client';
import PRShowcase from '../components/PRShowcase.vue';
import LangSwitch from '../components/LangSwitch.vue';

const { Layout } = DefaultTheme;
const route = useRoute();
const isZh = computed(
  () => route.path === '/zh' || route.path.startsWith('/zh/'),
);
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <LangSwitch />
    </template>
    <template #home-hero-image>
      <PRShowcase :lang="isZh ? 'zh' : 'en'" hero />
    </template>
  </Layout>
</template>
