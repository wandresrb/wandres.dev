const res = await fetch("https://api.example.com/catalogo", {
  cf: {
    cacheTtl: 300,          // cachea 300 segundos en el edge
    cacheEverything: true,  // aun si el origen no lo marco cacheable
  },
});
