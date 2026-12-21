function ajustarATrayecto(textEl, rutaEl, tamMax = 18, tamMin = 9) {
  const largoRuta = rutaEl.getTotalLength();
  for (let t = tamMax; t >= tamMin; t -= 0.5) {
    textEl.style.fontSize = `${t}px`;
    if (textEl.getComputedTextLength() <= largoRuta) return t;
  }
  return tamMin;
}
