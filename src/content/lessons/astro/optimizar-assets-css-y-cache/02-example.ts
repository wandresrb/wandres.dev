// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  build: {
    // 'auto' inyecta las hojas pequenas y enlaza las grandes
    inlineStylesheets: 'auto',
  },
});
