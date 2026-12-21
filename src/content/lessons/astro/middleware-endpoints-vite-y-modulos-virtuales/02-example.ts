'astro:config:setup': ({ addMiddleware }) => {
  addMiddleware({
    order: 'pre',
    entrypoint: 'mi-integracion/middleware.js',
  });
},
