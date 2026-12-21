// Cache: la verdad esta en otro sitio; ante la duda, se descarta y se vuelve a pedir.
async function leerComoCache(id: string) {
  const fresco = await servidor.leer(id);  // la autoridad es remota
  cache.guardar(id, fresco);
  return fresco;
}

// Replica: la verdad esta aqui; la red aporta lo que otros hicieron, no permiso.
function leerComoReplica(id: string) {
  return estado.obtener(id);               // la autoridad es local
}
