export default defineConfig({
  redirects: {
    '/viejo': '/nuevo',
    '/tienda/[id]': '/productos/[id]',
    '/panel': { status: 302, destination: '/login' },
  },
});
