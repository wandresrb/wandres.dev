const pausadasPorMi = new WeakSet();

function pausar(raiz = document) {
  for (const a of raiz.getAnimations({ subtree: true })) {
    if (a.playState === 'running') {
      a.pause();
      pausadasPorMi.add(a);
    }
  }
}

function reanudar(raiz = document) {
  for (const a of raiz.getAnimations({ subtree: true })) {
    if (pausadasPorMi.has(a)) {
      a.play();
      pausadasPorMi.delete(a);
    }
  }
}
