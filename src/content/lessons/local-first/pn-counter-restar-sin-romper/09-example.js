// El valor no ordena: hay que comparar los mapas, no los numeros
function compararPN(a, b) {
  const p = comparar(a.p, b.p);
  const n = comparar(a.n, b.n);
  if (p === n) return p;
  if (p === "iguales") return n;
  if (n === "iguales") return p;
  return "concurrentes";
}
