'astro:server:setup': ({ server, logger }) => {
  server.middlewares.use((req, _res, next) => {
    logger.info(`dev sirve ${req.url}`);
    next();
  });
},
