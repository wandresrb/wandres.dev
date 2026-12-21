// astro.config.mjs
export default defineConfig({
  image: {
    service: {
      entrypoint: 'mi-proveedor/servicio',
      config: { calidadPorDefecto: 'auto' },
    },
  },
});
