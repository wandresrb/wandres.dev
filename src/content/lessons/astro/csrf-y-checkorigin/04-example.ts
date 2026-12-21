// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'server',
  security: {
    checkOrigin: true, // valor por defecto; documentarlo es afirmar la postura
  },
});
