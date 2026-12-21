function memo(fn, opciones = {}) {
  const nodo = {
    fn,
    valor: undefined,
    estado: SUCIO,                     // nace sin calcular
    fuentes: new Set(),                // de quien leo
    observadores: new Set(),           // quien me lee
    iguales: opciones.iguales ?? Object.is,
  };
  registrar(nodo);                     // el duenno actual me posee, nivel 7
  return () => {
    if (nodo.estado !== LIMPIO) actualizar(nodo);   // pull: resuelvo si hace falta
    seguir(nodo);                                    // me registro con quien me lee
    return nodo.valor;
  };
}
