const fisica = createMutable({ x: 0, y: 0, vx: 2, vy: 1 });

// Un bucle externo que ni conoce Solid muta el objeto en cada frame
function paso(cuerpo: { x: number; y: number; vx: number; vy: number }) {
  cuerpo.x += cuerpo.vx;
  cuerpo.y += cuerpo.vy;
}

// La vista que lee fisica.x y fisica.y se actualiza sola
requestAnimationFrame(function bucle() {
  paso(fisica);            // mutacion externa, agnostica de Solid
  requestAnimationFrame(bucle);
});
