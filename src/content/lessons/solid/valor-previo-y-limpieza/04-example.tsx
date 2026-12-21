createEffect((maxPrevio) => {
  const v = valor();
  return v > maxPrevio ? v : maxPrevio; // maximo sostenido sin signal extra
}, -Infinity);
