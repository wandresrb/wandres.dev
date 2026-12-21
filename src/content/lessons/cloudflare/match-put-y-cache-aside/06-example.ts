ctx.waitUntil(
  cache.put(clave, fresca.clone()).catch((e) => {
    console.error("no se pudo cachear", e);
  }),
);
