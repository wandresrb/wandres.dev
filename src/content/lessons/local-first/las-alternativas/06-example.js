// Conjunto con prioridad al alta: cada elemento se anade con una etiqueta unica
function anadir(conj, elemento, replica) {
  const etiqueta = `${replica}:${crypto.randomUUID()}`;
  return { ...conj, [elemento]: new Set([...(conj[elemento] ?? []), etiqueta]) };
}

function quitar(conj, elemento) {
  const copia = { ...conj };
  delete copia[elemento]; // solo elimina las etiquetas que esta replica ha visto
  return copia;
}
// Un alta concurrente con una baja sobrevive: su etiqueta era desconocida para quien borro
