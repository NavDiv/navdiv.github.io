import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: process.env.PORTFOLIO_SITE || 'https://navdiv.github.io',
  base: process.env.PORTFOLIO_BASE || '/',
  devToolbar: { enabled: false }
});
