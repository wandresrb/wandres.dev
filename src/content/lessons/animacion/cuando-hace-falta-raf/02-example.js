let x = 0, objetivo = 0;

addEventListener('pointermove', (e) => { objetivo = e.clientX; });

function bucle() {
  x += (objetivo - x) * 0.12;          // depende del valor anterior
  cursor.style.transform = `translateX(${x}px)`;
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
