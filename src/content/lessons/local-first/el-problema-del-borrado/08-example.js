// Intento 2: una marca por elemento. Converge, pero mira que decide y que deja
function mezclarPorMarca(a, b) {
  const salida = new Map(a);
  for (const [e, reg] of b) {
    const previo = salida.get(e);
    if (!previo || reg.ts > previo.ts) salida.set(e, reg);
  }
  return salida;
}

const A = new Map([["x", { vivo: false, ts: 1200 }]]);  // borrado real en A
const B = new Map([["x", { vivo: true,  ts: 1240 }]]);  // A anadida antes, reloj adelantado

mezclarPorMarca(A, B).get("x").vivo;                    // true: gana la deriva del reloj
mezclarPorMarca(A, B).has("x");                         // true: la entrada nunca desaparece
