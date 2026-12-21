// Camino de escritura con autoridad remota: la operacion existe cuando el servidor lo dice.
async function guardarComoCliente(cambio: Cambio) {
  const respuesta = await servidor.aplicar(cambio);   // puede rechazar
  if (!respuesta.ok) return revertirEnPantalla(cambio);
  estado.aplicar(respuesta.canonico);                 // el servidor decide el resultado
}

// Camino de escritura con autoridad local: la operacion ya ocurrio.
function guardarComoReplica(cambio: Cambio) {
  estado.aplicar(cambio);        // valida en el acto, sin permiso de nadie
  bitacora.encolar(cambio);      // la red se entera despues, cuando pueda
}
