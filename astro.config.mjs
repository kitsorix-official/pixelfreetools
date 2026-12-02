import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import singleSitemap from './src/integrations/sitemap.mjs';

export default defineConfig({
  site: 'https://pixelfreetools.top',
  output: 'static',
  trailingSlash: 'always',
  integrations: [singleSitemap()],
  markdown: {
    shikiConfig: {
      theme: 'dark-plus',
    },
  },
  vite: {
    build: {
      // Keep client scripts as separate files so a strict script-src 'self' CSP can apply.
      assetsInlineLimit: 0,
    },
    plugins: [tailwindcss()],
  },
});
