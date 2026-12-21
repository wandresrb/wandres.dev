const ESCALA = 1000;
let recorrido = 0;

function medir() {
  recorrido = document.documentElement.scrollHeight - innerHeight;
}

function actualizar() {
  if (recorrido <= 0) { efecto.currentTime = 0; return; }
  const p = Math.min(1, Math.max(0, scrollY / recorrido));
  efecto.currentTime = p * ESCALA;
}

medir();
actualizar();
addEventListener('resize', () => { medir(); actualizar(); }, { passive: true });
addEventListener('scroll', actualizar, { passive: true });
