// Solo anima lo que se ve, y para del todo cuando no hay nada visible.
const visibles = new Set();

const observador = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (e.isIntersecting) visibles.add(e.target);
    else visibles.delete(e.target);
  }
  if (visibles.size > 0) arrancar();
});

let id = null;
function arrancar() {
  if (id !== null) return;
  const paso = () => {
    if (visibles.size === 0 || document.visibilityState !== 'visible') {
      id = null;
      return;   // Se para de verdad, no se sigue programando.
    }
    for (const el of visibles) dibujar(el);
    id = requestAnimationFrame(paso);
  };
  id = requestAnimationFrame(paso);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && visibles.size > 0) arrancar();
});
