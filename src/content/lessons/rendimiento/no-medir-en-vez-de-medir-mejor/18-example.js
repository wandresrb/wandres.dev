function flipAgrupado(elementos, mutar, opciones = {}) {
  const { duracion = 300, curva = 'cubic-bezier(0.2, 0, 0, 1)' } = opciones;

  // FASE 1: leer todas las posiciones iniciales. Un layout.
  const primeras = elementos.map((el) => el.getBoundingClientRect());

  // FASE 2: mutar. Ninguna lectura aqui dentro.
  mutar();

  // FASE 3: leer todas las posiciones finales. Un layout.
  const ultimas = elementos.map((el) => el.getBoundingClientRect());

  // FASE 4: animar. transform y opacity no tocan el layout.
  elementos.forEach((el, i) => {
    const a = primeras[i];
    const b = ultimas[i];
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if (dx === 0 && dy === 0) return;
    el.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px)' },
        { transform: 'none' },
      ],
      { duration: duracion, easing: curva }
    );
  });
}
