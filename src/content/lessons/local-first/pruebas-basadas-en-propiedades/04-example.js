const gSet = {
  unir: (a, b) => new Set([...a, ...b]),
  iguales: (a, b) => a.size === b.size && [...a].every((x) => b.has(x)),
};

const conjunto = (r) => {
  const s = new Set();
  const n = Math.floor(r() * 6);
  for (let i = 0; i < n; i += 1) s.add(Math.floor(r() * 8));
  return s;
};
const trio = (r) => [conjunto(r), conjunto(r), conjunto(r)];

console.log(paraTodo('conmutativa', trio, ([a, b]) =>
  gSet.iguales(gSet.unir(a, b), gSet.unir(b, a))));

console.log(paraTodo('asociativa', trio, ([a, b, c]) =>
  gSet.iguales(gSet.unir(gSet.unir(a, b), c), gSet.unir(a, gSet.unir(b, c)))));

console.log(paraTodo('idempotente', trio, ([a]) =>
  gSet.iguales(gSet.unir(a, a), a)));
