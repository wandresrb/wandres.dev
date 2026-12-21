// El mismo vite.config o rollup.config, con un cambio de import
import { defineConfig } from 'rolldown'

export default defineConfig({
  input: 'src/index.ts',
  external: ['react', 'react-dom'],
  output: { dir: 'dist', format: 'esm', sourcemap: true },
})
