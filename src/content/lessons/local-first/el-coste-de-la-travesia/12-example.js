// Instrumentacion minima dentro del cliente de RPC
let cruces = 0;
const historia = [];

function medir(id) {
  cruces++;
  const t0 = performance.now();
  return () => historia.push({ id, ms: performance.now() - t0 });
}

// Y una marca por interaccion para leerlo en el perfilador
performance.mark('pantalla-inicio');
// ... tras el primer pintado con datos
performance.measure('pantalla', 'pantalla-inicio');
console.log('cruces hasta pintar:', cruces);
