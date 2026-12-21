function medir(nombre, veces, fn) {
  fn();                                    // calentar
  const t0 = performance.now();
  for (let i = 0; i < veces; i++) fn();
  const t1 = performance.now();
  console.log(nombre, ((t1 - t0) / veces).toFixed(3), 'ms por pasada');
}

const N = 20000;
const puntos = Array.from({ length: N }, () => ({
  x: Math.random() * 800, y: Math.random() * 600,
  color: `hsl(${Math.random() * 360} 70% 60%)`,
}));

medir('un solo color', 20, () => {
  ctx.clearRect(0, 0, 800, 600);
  ctx.fillStyle = '#89b4fa';
  for (const p of puntos) ctx.fillRect(p.x, p.y, 4, 4);
});

medir('un color por objeto', 20, () => {
  ctx.clearRect(0, 0, 800, 600);
  for (const p of puntos) {
    ctx.fillStyle = p.color;               // 20000 analisis de cadena
    ctx.fillRect(p.x, p.y, 4, 4);
  }
});
