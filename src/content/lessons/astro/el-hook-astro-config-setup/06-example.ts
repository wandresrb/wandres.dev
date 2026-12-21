'astro:config:setup': ({ injectScript }) => {
  injectScript('page-ssr', `import 'mi-integracion/registro.js';`);
},
