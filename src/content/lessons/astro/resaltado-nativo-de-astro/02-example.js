// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  markdown: {
    syntaxHighlight: 'shiki', // valor por defecto, no hace falta escribirlo
  },
});
