// astro.config.mjs
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  env: {
    schema: {
      PUBLIC_API_URL: envField.string({ context: 'client', access: 'public' }),
      PORT: envField.number({ context: 'server', access: 'public', default: 8787 }),
      API_SECRET: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
