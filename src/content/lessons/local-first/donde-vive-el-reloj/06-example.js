// Un punto causal: quien lo produjo y cual de sus operaciones fue
const punto = { replica: "r-7f3a", n: 42 };

// Un contexto causal describe que puntos ha visto ya esta replica
const contexto = { "r-7f3a": 42, "r-91bd": 17 };

function yaVisto(ctx, p) {
  return (ctx[p.replica] ?? 0) >= p.n;
}
