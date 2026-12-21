function crearComputacion(fn, esEfecto, iguales) {
  const nodo = {
    fn, valor: undefined, estado: SUCIO, efecto: esEfecto,
    fuentes: new Set(), observadores: new Set(),
    hijos: [], limpiezas: [],                    // <- campos nuevos
    iguales: iguales ?? Object.is,
  };
  registrar(nodo);                                // <- punto 1: me posee el duenno actual
  return nodo;
}
