// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  i18n: {
    locales: ['es', 'en', 'fr'],
    defaultLocale: 'es',
  },
});
