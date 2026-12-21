import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel({
    edgeMiddleware: true,        // el middleware corre en el edge
    isr: { expiration: 60 },     // cachea la salida bajo demanda 60 s
  }),
});
