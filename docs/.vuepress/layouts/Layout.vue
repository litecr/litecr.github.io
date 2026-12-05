<script setup lang="ts">
import DefaultTheme from '@vuepress/theme-default/client';
import LangSwitch from '../components/LangSwitch.vue';

const { Layout } = DefaultTheme;
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <LangSwitch />
    </template>
  </Layout>
</template>
