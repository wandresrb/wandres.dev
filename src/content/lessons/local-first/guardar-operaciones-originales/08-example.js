// El texto no se guarda: se deriva del grafo
function textoDe(grafo, hastaVersion) {
  const orden = ordenTopologico(grafo, hastaVersion);
  let estadoInterno = crearEstadoVacio();   // el andamio, efimero
  for (const ev of orden) estadoInterno = integrar(estadoInterno, ev);
  return proyectar(estadoInterno);          // el texto visible
}
// Terminada la llamada, estadoInterno queda sin referencias y se recolecta
