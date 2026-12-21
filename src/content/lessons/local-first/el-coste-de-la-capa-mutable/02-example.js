// Editar un arbol persistente: solo se reescribe el camino a la raiz
function editar(raiz, camino, valorNuevo) {
  if (camino.length === 0) return guardar(valorNuevo);
  const [paso, ...resto] = camino;
  const hijoNuevo = editar(raiz.hijos[paso], resto, valorNuevo);
  const hijos = { ...raiz.hijos, [paso]: hijoNuevo }; // los demas se comparten
  return guardar(hijos);                               // nombre nuevo de la raiz
}
