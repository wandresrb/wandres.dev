// La categoria peligrosa es una consulta, no una intuicion
const pendientes = await db
  .transaction("documentos")
  .objectStore("documentos")
  .index("porEstado")
  .getAll("no_replicado");

indicador.actualizar({
  enRiesgo: pendientes.length,
  masAntiguo: pendientes[0]?.creadoEn ?? null,
});
