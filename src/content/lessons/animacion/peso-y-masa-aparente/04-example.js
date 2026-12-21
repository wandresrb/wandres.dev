// Duracion en funcion de la distancia, con suelo y techo.
function duracion(distanciaPx, base = 200, ref = 100) {
  const d = base * Math.sqrt(Math.max(distanciaPx, 1) / ref);
  return Math.min(Math.max(d, 120), 520);
}

const dy = destino.top - origen.top;
tarjeta.animate(
  [{ translate: `0 ${-dy}px` }, { translate: '0 0' }],
  { duration: duracion(Math.abs(dy)), easing: 'cubic-bezier(0.2, 0, 0, 1)' }
);
