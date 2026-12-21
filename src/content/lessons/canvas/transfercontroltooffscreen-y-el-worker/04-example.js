// render.js
let ctx = null;
let lienzo = null;
let estado = { ancho: 0, alto: 0, dpr: 1, puntero: { x: 0, y: 0 } };
let corriendo = false;

self.onmessage = ({ data }) => {
  switch (data.tipo) {
    case 'init':
      lienzo = data.lienzo;
      ctx = lienzo.getContext('2d');
      arrancar();
      break;
    case 'resize':
      lienzo.width = data.ancho;      // el buffer se controla desde aqui
      lienzo.height = data.alto;
      estado.ancho = data.ancho / data.dpr;
      estado.alto = data.alto / data.dpr;
      estado.dpr = data.dpr;
      break;
    case 'puntero':
      estado.puntero.x = data.x;
      estado.puntero.y = data.y;
      break;
    case 'pausa':
      corriendo = false;
      break;
    case 'reanudar':
      if (!corriendo) arrancar();
      break;
  }
};

function arrancar() {
  corriendo = true;
  let anterior = performance.now();
  const marco = ahora => {
    if (!corriendo) return;
    const dt = Math.min(50, ahora - anterior);
    anterior = ahora;
    actualizar(dt);
    dibujar();
    requestAnimationFrame(marco);
  };
  requestAnimationFrame(marco);
}

const particulas = Array.from({ length: 900 }, () => ({
  x: Math.random(), y: Math.random(),
  vx: (Math.random() - 0.5) * 0.0004, vy: (Math.random() - 0.5) * 0.0004,
}));

function actualizar(dt) {
  for (const p of particulas) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < 0 || p.x > 1) p.vx *= -1;
    if (p.y < 0 || p.y > 1) p.vy *= -1;
  }
}

function dibujar() {
  const { ancho, alto, dpr, puntero } = estado;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);
  ctx.fillStyle = '#89b4fa';
  for (const p of particulas) {
    const x = p.x * ancho, y = p.y * alto;
    const d = Math.hypot(x - puntero.x, y - puntero.y);
    const r = d < 90 ? 1.5 + (90 - d) / 22 : 1.5;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
