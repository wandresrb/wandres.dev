async function seguraParaNavegacion(respuesta) {
  if (!respuesta.redirected) return respuesta;
  // Se reconstruye para limpiar la marca de redireccion.
  const cuerpo = await respuesta.blob();
  return new Response(cuerpo, {
    status: respuesta.status,
    statusText: respuesta.statusText,
    headers: respuesta.headers,
  });
}
