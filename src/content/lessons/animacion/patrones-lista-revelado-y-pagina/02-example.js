const CURVA = "cubic-bezier(0.4, 0, 0.2, 1)";
const ESCALA = [100, 150, 250, 320, 400];
const ajustar = (ms) => ESCALA.reduce((a, b) => (Math.abs(b - ms) < Math.abs(a - ms) ? b : a));

export function flip(elementos, mutar, { curva = CURVA, base = 250 } = {}) {
  const lista = [...elementos];

  // FIRST: la caja visual actual, que incluye el transform de una animacion
  // en curso. Por eso se mide ANTES de cancelar nada.
  const antes = new Map(lista.map((el) => [el, el.getBoundingClientRect()]));

  // Se cancela lo que hubiera para que la medida del despues sea la real.
  for (const el of lista) {
    for (const a of el.getAnimations()) {
      if (a.id === "flip") a.cancel();
    }
  }

  // LAST: el DOM cambia y se vuelve a medir. Todas las lecturas juntas.
  mutar();
  const despues = new Map(lista.map((el) => [el, el.getBoundingClientRect()]));

  // INVERT y PLAY.
  const animaciones = [];
  for (const el of lista) {
    const a = antes.get(el);
    const b = despues.get(el);
    if (!a || !b || b.width === 0) continue;

    const dx = a.left - b.left;
    const dy = a.top - b.top;
    const sx = a.width / b.width;
    const sy = a.height / b.height;

    const quieto =
      Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 &&
      Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01;
    if (quieto) continue;

    const duracion = ajustar(base * Math.sqrt(Math.max(Math.hypot(dx, dy), 1) / 200));

    animaciones.push(
      el.animate(
        [
          { transformOrigin: "top left", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
          { transformOrigin: "top left", transform: "none" },
        ],
        { duration: duracion, easing: curva, id: "flip" }
      )
    );
  }

  return Promise.all(animaciones.map((a) => a.finished.catch(() => {})));
}
