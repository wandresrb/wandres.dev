// apps/web/vite.config.ts: el minimo, el motor ya es Rolldown
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { sourcemap: true }
})
