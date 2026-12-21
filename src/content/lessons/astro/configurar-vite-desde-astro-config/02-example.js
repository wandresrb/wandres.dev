import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    resolve: {
      alias: { '@lib': '/src/lib', '@ui': '/src/components/ui' },
    },
    ssr: {
      noExternal: ['paquete-solo-esm'],
      external: ['dependencia-con-binario-nativo'],
    },
    optimizeDeps: {
      include: ['libreria-cjs-profunda'],
    },
    plugins: [],
  },
});
