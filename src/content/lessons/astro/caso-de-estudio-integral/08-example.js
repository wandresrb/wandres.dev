// astro.config.mjs
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  adapter: cloudflare(),
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
});
