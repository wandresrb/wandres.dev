'astro:build:done': async ({ dir, pages, logger }) => {
  logger.info(`generadas ${pages.length} paginas en ${dir.pathname}`);
  // aqui es seguro escribir ficheros extra junto a la salida
},
