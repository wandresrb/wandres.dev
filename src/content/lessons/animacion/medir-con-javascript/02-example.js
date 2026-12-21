const DURACION = 280;
const CURVA = 'cubic-bezier(0.2, 0, 0, 1)';

/**
 * Despliega o repliega un elemento de altura desconocida.
 * Devuelve una promesa que se resuelve al terminar.
 */
async function alternar(el, abrir) {
  // Cancela cualquier animacion de altura en curso y captura el punto actual.
  const previas = el.getAnimations().filter((a) => a.id === 'altura');
  const alturaActual = el.getBoundingClientRect().height;
  previas.forEach((a) => a.cancel());

  // Estado estable desde el que medir el destino.
  el.style.overflow = 'hidden';
  el.style.height = abrir ? 'auto' : '0px';
  const alturaDestino = el.getBoundingClientRect().height;

  // Duracion proporcional al recorrido pendiente, con suelo y techo.
  const recorrido = Math.abs(alturaDestino - alturaActual);
  const total = abrir ? Math.max(alturaDestino, 1) : Math.max(alturaActual, 1);
  const dur = Math.min(Math.max(DURACION * (recorrido / total), 90), DURACION);

  const anim = el.animate(
    [{ height: `${alturaActual}px` }, { height: `${alturaDestino}px` }],
    { duration: dur, easing: CURVA, fill: 'backwards' }
  );
  anim.id = 'altura';

  try {
    await anim.finished;
    // Al terminar, devolver el control al layout.
    el.style.height = abrir ? 'auto' : '0px';
    el.style.overflow = abrir ? '' : 'hidden';
  } catch {
    // Cancelada por otra llamada: no tocar nada, manda la nueva.
  }
}
