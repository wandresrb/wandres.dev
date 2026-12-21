'astro:config:setup': ({ injectRoute }) => {
  injectRoute({
    pattern: '/_estado',
    entrypoint: 'mi-integracion/paginas/estado.astro',
    prerender: false,
  });
},
