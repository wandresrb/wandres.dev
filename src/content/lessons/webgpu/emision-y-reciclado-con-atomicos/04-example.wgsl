// Contador monotono: nunca se desborda, y el limite lo pone el uniform.
let ticket = atomicAdd(&cont.emitidas, 1u);
if (ticket >= p.presupuestoFrame) { parts[i] = q; return; }
q = nacer(i, hash(i ^ p.semilla ^ ticket));
