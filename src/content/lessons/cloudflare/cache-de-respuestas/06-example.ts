// instrumenta el acierto para poder decidir con datos
const respuesta = await fetch(url, opciones);
const estado = respuesta.headers.get("cf-aig-cache-status");

ctx.waitUntil(
  env.METRICAS.writeDataPoint({
    blobs: [funcion, modelo, estado ?? "desconocido"],
    doubles: [Date.now() - inicio],
    indexes: [funcion],
  }),
);
