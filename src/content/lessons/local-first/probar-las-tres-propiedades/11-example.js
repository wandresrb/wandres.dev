function mergeMalo(a, b) {
  const s = new ORSet(a.replica);
  s.altas = new Map([...a.altas, ...b.altas]);       // reemplaza en vez de unir
  s.bajas = new Set([...a.bajas, ...b.bajas]);
  return s;
}
const chk = (n, x, y) => console.log((serializar(x) === serializar(y) ? "OK    " : "FALLA ") + n);
chk("conmutativa", mergeMalo(A, B), mergeMalo(B, A));
chk("asociativa ", mergeMalo(A, mergeMalo(B, C)), mergeMalo(mergeMalo(A, B), C));
chk("idempotente", mergeMalo(A, A), A);
console.log("--- ahora con A y C, que anaden cafe de forma independiente ---");
chk("conmutativa", mergeMalo(A, C), mergeMalo(C, A));
console.log("A con C:", serializar(mergeMalo(A, C)));
console.log("C con A:", serializar(mergeMalo(C, A)));
