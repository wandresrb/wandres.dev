const igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);

function verificarSemirreticulo(fusionar, muestras) {
  for (const a of muestras) {
    if (!igual(fusionar(a, a), a)) return "falla la idempotencia";
    for (const b of muestras) {
      if (!igual(fusionar(a, b), fusionar(b, a))) return "falla la conmutatividad";
      for (const c of muestras) {
        const izquierda = fusionar(fusionar(a, b), c);
        const derecha = fusionar(a, fusionar(b, c));
        if (!igual(izquierda, derecha)) return "falla la asociatividad";
      }
    }
  }
  return "cumple las tres";
}

verificarSemirreticulo(fusionar, [ana, luis]); // -> falla la conmutatividad
