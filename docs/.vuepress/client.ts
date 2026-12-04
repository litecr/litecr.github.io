import { defineClientConfig } from 'vuepress/client';
import ConfigGenerator from './components/ConfigGenerator.vue';
import HomeOverview from './components/HomeOverview.vue';
import PRShowcase from './components/PRShowcase.vue';
import './styles/index.scss';

export default defineClientConfig({
  enhance({ app }) {
    app.component('HomeOverview', HomeOverview);
    app.component('ConfigGenerator', ConfigGenerator);
    app.component('PRShowcase', PRShowcase);
  },
});
