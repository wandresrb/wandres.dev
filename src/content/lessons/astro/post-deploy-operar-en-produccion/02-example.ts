// astro.config.mjs
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  env: {
    schema: {
      API_URL: envField.string({ context: 'server', access: 'secret' }),
      PUBLIC_ANALYTICS: envField.string({ context: 'client', access: 'public' }),
    },
  },
});
