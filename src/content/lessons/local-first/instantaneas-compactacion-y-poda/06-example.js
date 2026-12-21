// Podar por debajo de un corte declarado
function podar(estado, corte) {
  const cubierta = (id) => (corte[id.replica] ?? 0) >= id.seq;
  return {
    ...estado,
    lapidas: estado.lapidas.filter((l) => !cubierta(l.id)),
    posicion: estado.posicion.filter((p) => !p.resuelta || !cubierta(p.id)),
    grafo: estado.grafo.filter((c) => !cubierta(c.id)),
    corte,                                  // se publica junto al resultado
  };
}
