// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://vpnyoutube.com',
  output: 'static',
  trailingSlash: 'always',

  integrations: [
    sitemap(),
  ],

  build: {
    inlineStylesheets: 'always',
  },

  compressHTML: true,

  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },

  vite: {
    build: {
      cssMinify: 'lightningcss',
    },
  },
});
