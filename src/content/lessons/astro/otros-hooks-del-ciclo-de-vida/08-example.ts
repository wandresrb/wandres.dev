'astro:build:ssr': ({ manifest, entryPoints, middlewareEntryPoint, logger }) => {
  logger.info(`rutas de servidor: ${entryPoints.size}`);
  // un adapter usaria esto para generar su fichero de entrada del runtime
},
