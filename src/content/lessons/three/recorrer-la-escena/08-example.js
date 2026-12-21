export function indexar(raiz) {
  const porNombre = new Map();
  const mallas = [];
  const animables = [];

  raiz.traverse((nodo) => {
    if (nodo.name) porNombre.set(nodo.name, nodo);
    if (nodo.isMesh) mallas.push(nodo);
    if (nodo.userData.animable) animables.push(nodo);
  });

  return { porNombre, mallas, animables };
}
