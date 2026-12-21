// astro.config.mjs — las cuatro claves colaborando
export default defineConfig({
  site: 'https://midominio.com',
  base: '/docs',
  trailingSlash: 'never',
  build: { format: 'file' },
});
