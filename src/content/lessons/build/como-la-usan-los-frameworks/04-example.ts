// vite.config.ts con el plugin de Cloudflare
import { defineConfig } from 'vite'
import { cloudflare } from '@cloudflare/vite-plugin'

export default defineConfig({
  plugins: [cloudflare()],
  // el plugin declara un entorno workerd y ejecuta tu Worker
  // dentro de Miniflare, con HMR, en el runtime real del edge
})
