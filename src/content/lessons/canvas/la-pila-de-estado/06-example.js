// 1. try/finally: correcto siempre, incluso con excepciones
function conEstado(ctx, fn) {
  ctx.save();
  try { fn(ctx); } finally { ctx.restore(); }
}

conEstado(ctx, c => {
  c.translate(100, 50);
  c.rotate(0.4);
  c.fillRect(-20, -20, 40, 40);
});

// 2. Comprobacion en desarrollo: contar profundidad
let profundidad = 0;
const _save = ctx.save.bind(ctx), _restore = ctx.restore.bind(ctx);
ctx.save = () => { profundidad++; _save(); };
ctx.restore = () => { profundidad--; _restore(); };
// Al final de cada fotograma:
if (profundidad !== 0) console.error('Pila desbalanceada:', profundidad);
