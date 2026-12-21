// Promocion temporal correcta: se pone antes de animar y se quita al terminar
function animarConCapaTemporal(el, keyframes, opciones) {
  el.style.willChange = 'transform, opacity';
  const animacion = el.animate(keyframes, opciones);
  animacion.finished
    .catch(() => {})
    .finally(() => { el.style.willChange = 'auto'; });
  return animacion;
}

// Ejemplo ejecutable
const caja = document.createElement('div');
caja.style.cssText = 'width:80px;height:80px;background:#89b4fa;border-radius:12px';
document.body.append(caja);
animarConCapaTemporal(caja,
  [{ transform: 'translateX(0)' }, { transform: 'translateX(240px)' }],
  { duration: 900, iterations: 2, direction: 'alternate', easing: 'ease-in-out' }
);
