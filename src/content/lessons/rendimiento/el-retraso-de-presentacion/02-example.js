console.log({
  nodos: document.querySelectorAll('*').length,
  profundidadMax: Math.max(...[...document.querySelectorAll('*')].map((e) => {
    let d = 0, n = e;
    while ((n = n.parentElement)) d++;
    return d;
  })),
});
