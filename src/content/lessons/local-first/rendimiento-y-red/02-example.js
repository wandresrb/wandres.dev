// Camino orientado a servidor: la interfaz espera una respuesta remota.
async function renombrar(id, nombre) {
  const res = await peticion('PATCH', '/doc/' + id, { nombre });
  if (!res.ok) throw new Error('fallo de red o de validacion');
  pintar(res.cuerpo);
}
