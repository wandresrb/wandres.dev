// Observador: null
conObservador(memoA, () => {
  // Observador: memoA
  conObservador(memoB, () => {
    // Observador: memoB
    leer(fuente);              // la arista se teje hacia memoB
  });
  // Observador: memoA restaurado
  leer(otraFuente);            // esta arista va hacia memoA
});
// Observador: null
