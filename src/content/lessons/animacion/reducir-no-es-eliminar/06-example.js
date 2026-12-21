const raiz = getComputedStyle(document.documentElement);
const num = (nombre) => parseFloat(raiz.getPropertyValue(nombre));
const ms = (nombre) => {
  const v = raiz.getPropertyValue(nombre).trim();
  return v.endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000;
};

export function aparecer(elemento) {
  const distancia = 24 * num("--mov-distancia");
  return elemento.animate(
    [
      { opacity: 0, transform: `translateY(${distancia}px)` },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: ms("--mov-media"), easing: "cubic-bezier(0, 0, 0.2, 1)", fill: "both" }
  );
}
