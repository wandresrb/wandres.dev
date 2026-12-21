function desmontar(raiz) {
  for (const a of raiz.getAnimations({ subtree: true })) a.cancel();
  raiz.remove();
}
