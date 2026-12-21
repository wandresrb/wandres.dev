function reordenar(lista, comparador) {
  const visibles = [...lista.children].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  });

  visibles.forEach((el, i) => {
    el.style.viewTransitionName = `fila-${i}`;
  });

  const t = document.startViewTransition(() => {
    [...lista.children]
      .sort(comparador)
      .forEach((el) => lista.appendChild(el));
  });

  t.finished.finally(() => {
    visibles.forEach((el) => {
      el.style.viewTransitionName = '';
    });
  });

  return t;
}
