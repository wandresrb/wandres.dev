function efecto(fn) {
  const nodo = crearComputacion(fn, true);
  actualizar(nodo);
  return () => desechar(nodo);
}
