const muelle = crearMuelle({ x: 0, objetivo: 300, k: 200, c: 20, m: 1 });
const caja = document.querySelector('.caja');
let anterior = performance.now();
let handle = 0;

function frame(ahora) {
  const dt = (ahora - anterior) / 1000;
  anterior = ahora;
  const s = muelle.avanzar(dt);
  caja.style.transform = `translateX(${s.x}px)`;

  if (enReposo(s, 300)) {
    caja.style.transform = `translateX(300px)`;   // aterrizaje exacto
    return;
  }
  handle = requestAnimationFrame(frame);
}

handle = requestAnimationFrame(frame);
