export function configurarSombras(raiz, { emitir = true, recibir = true } = {}) {
  raiz.traverse((nodo) => {
    if (!nodo.isMesh) return;
    nodo.castShadow = emitir;
    nodo.receiveShadow = recibir;
  });
}
