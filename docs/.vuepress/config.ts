import { viteBundler } from '@vuepress/bundler-vite';
import { searchPlugin } from '@vuepress/plugin-search';
import { defaultTheme } from '@vuepress/theme-default';
import { defineUserConfig } from 'vuepress';

export default defineUserConfig({
  base: '/',
  bundler: viteBundler({
    viteOptions: {
      ssr: {
        noExternal: [/^@vuepress\//],
      },
    },
  }),

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0891b2' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'LiteCR' }],
    ['meta', { property: 'og:title', content: 'LiteCR — Free-Tier, Zero-SaaS AI PR Reviewer' }],
    [
      'meta',
      {
        property: 'og:description',
        content:
          'Deploy your own GitHub App on Cloudflare Workers with Bring Your Own AI — zero servers, zero third-party code access.',
      },
    ],
    ['meta', { property: 'og:image', content: 'https://litecr.github.io/og-card.png' }],
    ['meta', { property: 'og:image:width', content: '1280' }],
    ['meta', { property: 'og:image:height', content: '640' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'LiteCR — Free-Tier, Zero-SaaS AI PR Reviewer' }],
    [
      'meta',
      {
        name: 'twitter:description',
        content:
          'Deploy your own GitHub App on Cloudflare Workers with Bring Your Own AI — zero servers, zero third-party code access.',
      },
    ],
    ['meta', { name: 'twitter:image', content: 'https://litecr.github.io/og-card.png' }],
  ],

  locales: {
    '/': {
      lang: 'en-US',
      title: 'LiteCR',
      description:
        'Self-hosted, zero-SaaS, free-tier friendly AI pull request review engine.',
    },
    '/zh/': {
      lang: 'zh-CN',
      title: 'LiteCR',
      description:
        '自托管、零 SaaS、可免费部署的多模型只读 AI PR 代码审查引擎。',
    },
  },

  theme: defaultTheme({
    logo: '/logo.svg',
    hostname: 'https://litecr.github.io',
    outline: { level: [2, 3] },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/litecr/litecr' },
    ],

    locales: {
      '/': {
        label: 'English',
        lang: 'en-US',
        editLink: {
          pattern: 'https://github.com/litecr/litecr.github.io/edit/main/docs/:path',
          text: 'Edit this page on GitHub',
        },
        footer: {
          message: 'Released under the MIT License.',
          copyright: 'Open-Source GitHub App PR Review Engine · litecr/litecr',
        },
        nav: [
          { text: 'Guide', link: '/guide/', activeMatch: '^/guide/' },
          { text: 'Quick Start', link: '/guide/quick-start.html' },
          { text: 'Reference', link: '/reference/worker.html', activeMatch: '^/reference/' },
          { text: 'Config Generator', link: '/tools/config-generator.html', activeMatch: '^/tools/' },
        ],
        sidebar: {
          '/': [
            {
              text: 'Guide',
              items: [
                { text: 'Introduction & Why LiteCR', link: '/guide/' },
                { text: 'Architecture', link: '/guide/architecture.html' },
                { text: 'Quick Start', link: '/guide/quick-start.html' },
                { text: 'Free Hosting & Providers', link: '/guide/hosting-and-providers.html' },
                { text: 'BYOA Models & Verifier', link: '/guide/models-and-verifier.html' },
                { text: 'Visual PR Diagrams', link: '/guide/visual-diagrams.html' },
                { text: 'Repository Config & Rules', link: '/guide/repo-config.html' },
              ],
            },
            {
              text: 'Reference',
              items: [
                { text: 'Worker Configuration', link: '/reference/worker.html' },
                { text: 'Runner CLI & Environment', link: '/reference/runner.html' },
                { text: 'Commands, Checks & Verdicts', link: '/reference/commands-and-checks.html' },
                { text: 'Security Model', link: '/reference/security.html' },
              ],
            },
            {
              text: 'Tools & Operations',
              items: [
                { text: 'Interactive Config Generator', link: '/tools/config-generator.html' },
                { text: 'Operations & Troubleshooting', link: '/tools/operations.html' },
              ],
            },
          ],
        },
      },
      '/zh/': {
        label: '简体中文',
        lang: 'zh-CN',
        outline: { level: [2, 3], label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        editLink: {
          pattern: 'https://github.com/litecr/litecr.github.io/edit/main/docs/:path',
          text: '在 GitHub 上编辑此页',
        },
        footer: {
          message: '基于 MIT 协议开源。',
          copyright: '开源 GitHub App PR 审查引擎 · litecr/litecr',
        },
        tip: '提示',
        warning: '注意',
        danger: '警告',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        sidebarMenuLabel: '菜单',
        returnToTopLabel: '回到顶部',
        langMenuLabel: '切换语言',
        nav: [
          { text: '指南', link: '/zh/guide/', activeMatch: '^/zh/guide/' },
          { text: '快速开始', link: '/zh/guide/quick-start.html' },
          { text: '参考手册', link: '/zh/reference/worker.html', activeMatch: '^/zh/reference/' },
          { text: '配置生成器', link: '/zh/tools/config-generator.html', activeMatch: '^/zh/tools/' },
        ],
        sidebar: {
          '/zh/': [
            {
              text: '指南',
              items: [
                { text: '介绍与为什么选 LiteCR', link: '/zh/guide/' },
                { text: '系统架构', link: '/zh/guide/architecture.html' },
                { text: '快速开始', link: '/zh/guide/quick-start.html' },
                { text: '免费托管与执行器', link: '/zh/guide/hosting-and-providers.html' },
                { text: 'BYOA 多模型与对抗式 Verifier', link: '/zh/guide/models-and-verifier.html' },
                { text: '可视化 PR 架构图', link: '/zh/guide/visual-diagrams.html' },
                { text: '仓库级配置与规则', link: '/zh/guide/repo-config.html' },
              ],
            },
            {
              text: '参考手册',
              items: [
                { text: 'Worker 配置参考', link: '/zh/reference/worker.html' },
                { text: 'Runner CLI 与环境变量', link: '/zh/reference/runner.html' },
                { text: '命令、Check 与结论门禁', link: '/zh/reference/commands-and-checks.html' },
                { text: '安全模型与最小权限', link: '/zh/reference/security.html' },
              ],
            },
            {
              text: '工具与运维',
              items: [
                { text: '交互式配置生成器', link: '/zh/tools/config-generator.html' },
                { text: '运维与排障指南', link: '/zh/tools/operations.html' },
              ],
            },
          ],
        },
      },
    },
  }),

  plugins: [
    searchPlugin({
      locales: {
        '/': { placeholder: 'Search docs' },
        '/zh/': { placeholder: '搜索文档' },
      },
    }),
  ],
});
