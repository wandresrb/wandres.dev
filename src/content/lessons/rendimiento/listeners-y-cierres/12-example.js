function inicializar(elemento) {
  const enorme = new Array(1_000_000).fill('dato');  // decenas de MB
  const contador = { valor: 0 };

  // Este cierre usa `enorme`. Se ejecuta una vez y se descarta.
  const total = (() => enorme.length)();

  // Este cierre NO menciona `enorme`. Pero comparte contexto con el
  // anterior, y se queda registrado para siempre.
  window.addEventListener('scroll', () => {
    contador.valor++;
  });

  return total;
}
