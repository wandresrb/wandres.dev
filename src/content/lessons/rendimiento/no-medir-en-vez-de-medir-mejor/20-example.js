const filas = Array.from(lista.children);
flipAgrupado(filas, () => {
  filas
    .slice()
    .sort((a, b) => a.dataset.precio - b.dataset.precio)
    .forEach((f) => lista.appendChild(f));
});
