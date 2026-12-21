const respuesta = await fetch(peticion, {
  cf: {
    cacheEverything: true,
    cacheTtlByStatus: { "200-299": 3600, "404": 60, "500-599": 0 },
  },
});
