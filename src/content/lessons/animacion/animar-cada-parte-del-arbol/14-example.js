function navegar(mutacion, sentido) {
  const raiz = document.documentElement;
  raiz.dataset.sentido = sentido;

  const t = document.startViewTransition(mutacion);
  t.finished.finally(() => delete raiz.dataset.sentido);
  return t;
}
