// astro.config.mjs — dos maneras de nombrar un driver
import { defineConfig, sessionDrivers } from 'astro/config';

export default defineConfig({
  session: {
    // 1) ayudante dedicado
    driver: sessionDrivers.redis({ url: process.env.REDIS_URL }),
    // 2) cualquier driver de unstorage por entrypoint (alternativa)
    // driver: { entrypoint: 'unstorage/drivers/fs', config: { base: './.sessions' } },
  },
});
