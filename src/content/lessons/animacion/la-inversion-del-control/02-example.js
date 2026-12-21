const barra = document.querySelector('.progreso');
let alto = 0;

function medir() {
  alto = document.documentElement.scrollHeight - innerHeight;
}
medir();
addEventListener('resize', medir);

let pendiente = false;
addEventListener('scroll', () => {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    const p = alto > 0 ? Math.min(1, scrollY / alto) : 0;
    barra.style.transform = `scaleX(${p})`;
    pendiente = false;
  });
}, { passive: true });
