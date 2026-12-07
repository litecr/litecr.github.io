<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vuepress/client';
import DefaultTheme from '@vuepress/theme-default/client';
import HomeHero from '../components/HomeHero.vue';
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
    <template #home-hero-before>
      <HomeHero :lang="isZh ? 'zh' : 'en'" />
    </template>
  </Layout>
</template>
