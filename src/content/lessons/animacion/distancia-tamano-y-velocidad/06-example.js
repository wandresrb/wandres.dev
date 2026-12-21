export function moverConMedida(elemento, mutar) {
  const antes = elemento.getBoundingClientRect();
  mutar();                                   // el DOM cambia, el elemento salta
  const despues = elemento.getBoundingClientRect();

  const dx = antes.left - despues.left;
  const dy = antes.top - despues.top;
  if (dx === 0 && dy === 0) return null;

  const duracion = duracionPorDistancia(Math.hypot(dx, dy));
  const fraccion = (despues.width * despues.height) / (innerWidth * innerHeight);
  const ajustada = fraccion > 0.33 ? subirEscalon(duracion)
                 : fraccion < 0.1  ? bajarEscalon(duracion)
                 : duracion;

  return elemento.animate(
    [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
    { duration: ajustada, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
  );
}

const subirEscalon = (v) => ESCALA[Math.min(ESCALA.indexOf(v) + 1, ESCALA.length - 1)];
const bajarEscalon = (v) => ESCALA[Math.max(ESCALA.indexOf(v) - 1, 0)];
