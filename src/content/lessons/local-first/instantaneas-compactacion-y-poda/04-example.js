// Coalescer operaciones de la misma replica cuando el efecto es acumulable
function coalescer(ops) {
  const salida = [];
  for (const op of ops) {
    const previa = salida.at(-1);
    const fusionable =
      previa && previa.replica === op.replica &&
      previa.tipo === op.tipo && op.tipo === "incr" &&
      previa.seq + 1 === op.seq;
    if (fusionable) { previa.n += op.n; previa.seq = op.seq; }
    else salida.push({ ...op });
  }
  return salida;
}

coalescer([
  { replica: "A", seq: 1, tipo: "incr", n: 1 },
  { replica: "A", seq: 2, tipo: "incr", n: 1 },
  { replica: "A", seq: 3, tipo: "incr", n: 1 },
]).length;   // una sola operacion con n igual a tres
