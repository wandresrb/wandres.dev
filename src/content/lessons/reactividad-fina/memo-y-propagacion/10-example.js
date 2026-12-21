function crearComputacion(fn, esEfecto, iguales) {
  return {
    fn, valor: undefined, estado: SUCIO, efecto: esEfecto,
    fuentes: new Set(), observadores: new Set(),
    iguales: iguales ?? Object.is,
  };
}

function memo(fn, opciones = {}) {
  const nodo = crearComputacion(fn, false, opciones.iguales);
  return () => {
    if (nodo.estado !== LIMPIO) actualizar(nodo);   // pull: resuelvo si hace falta
    seguir(nodo);                                    // me registro con quien me lee
    return nodo.valor;
  };
}

function efecto(fn) {
  const nodo = crearComputacion(fn, true);
  actualizar(nodo);                                  // ansioso: corre al crearse
  return nodo;
}
