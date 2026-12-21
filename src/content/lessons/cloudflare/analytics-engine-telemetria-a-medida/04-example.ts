export default {
  async fetch(request, env, ctx) {
    const inicio = Date.now();
    const url = new URL(request.url);
    const pais = request.cf?.country ?? "XX";

    // ... la lógica del Worker ...

    env.AE.writeDataPoint({
      indexes: [url.pathname],               // clave de muestreo (1 como maximo)
      blobs: [pais, request.method],         // dimensiones: hasta 20 cadenas
      doubles: [Date.now() - inicio],        // metricas: hasta 20 numeros
    });

    return new Response("ok");
  },
};
