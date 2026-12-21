function trasElPintado(fn) {
  requestAnimationFrame(() => {
    // Dentro del rAF: el fotograma se va a componer. Un setTimeout desde aqui
    // se ejecuta despues de que ese fotograma este presentado.
    setTimeout(fn, 0);
  });
}
