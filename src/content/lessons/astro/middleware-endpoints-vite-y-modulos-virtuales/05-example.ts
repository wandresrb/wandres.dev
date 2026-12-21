'astro:config:setup': ({ injectRoute }) => {
  injectRoute({
    pattern: '/api/salud',
    entrypoint: 'mi-integracion/endpoints/salud.ts',
    prerender: false,
  });
},
