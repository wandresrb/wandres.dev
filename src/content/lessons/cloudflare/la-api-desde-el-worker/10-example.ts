// Escribe solo si el objeto no ha cambiado desde el etag que conoces.
const resultado = await env.BUCKET.put(clave, cuerpo, {
  onlyIf: { etagMatches: etagConocido },
});
if (resultado === null) {
  return new Response("conflicto: alguien escribió antes", { status: 412 });
}
