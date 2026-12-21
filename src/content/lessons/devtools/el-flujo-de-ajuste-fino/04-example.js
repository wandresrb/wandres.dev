// Animar respetando la preferencia, sin perder la señal de finalizacion
function animarAccesible(el, keyframesCompletos, opciones = {}) {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const keyframes = reducido
    ? [{ opacity: 0 }, { opacity: 1 }]        // solo aparicion, sin desplazamiento
    : keyframesCompletos;

  const config = {
    duration: reducido ? 100 : (opciones.duration ?? 300),
    easing: opciones.easing ?? 'cubic-bezier(.16,1,.3,1)',
    fill: opciones.fill ?? 'both'
  };

  // Siempre devuelve una animacion real, asi que finished siempre resuelve
  return el.animate(keyframes, config);
}

// Ejemplo ejecutable: la promesa de finalizacion funciona en los dos modos
const tarjeta = document.createElement('div');
tarjeta.textContent = 'Contenido';
tarjeta.style.cssText = 'padding:16px;background:#cba6f7;color:#11111b;border-radius:10px;width:180px';
document.body.append(tarjeta);

const anim = animarAccesible(tarjeta, [
  { opacity: 0, transform: 'translateY(20px) scale(.96)' },
  { opacity: 1, transform: 'none' }
]);
await anim.finished;
console.log('La animacion termino. Esto se ejecuta en los dos modos.');
