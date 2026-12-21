// astro.config.mjs: empaquetar un paquete CJS problematico en el servidor
export default defineConfig({
  vite: { ssr: { noExternal: ['paquete-cjs-que-rompe-en-ssr'] } },
});
