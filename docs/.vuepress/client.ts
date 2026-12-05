import { defineClientConfig } from 'vuepress/client';
import AppManifestCreator from './components/AppManifestCreator.vue';
import HomeOverview from './components/HomeOverview.vue';
import PRShowcase from './components/PRShowcase.vue';
import Layout from './layouts/Layout.vue';
import './styles/index.scss';

export default defineClientConfig({
  enhance({ app }) {
    app.component('AppManifestCreator', AppManifestCreator);
    app.component('HomeOverview', HomeOverview);
    app.component('PRShowcase', PRShowcase);
  },
  layouts: {
    Layout,
  },
});
