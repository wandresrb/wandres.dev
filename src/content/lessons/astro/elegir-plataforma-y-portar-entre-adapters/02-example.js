// de un servidor Node...
import node from '@astrojs/node';
export default defineConfig({ adapter: node({ mode: 'standalone' }) });

// ...al edge de Cloudflare, en una linea
import cloudflare from '@astrojs/cloudflare';
export default defineConfig({ adapter: cloudflare() });
