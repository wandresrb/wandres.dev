function mergeMalo(a, b) {
  const s = new ORSet(a.replica);
  s.altas = new Map([...a.altas, ...b.altas]);       // el segundo pisa al primero
  s.bajas = new Set([...a.bajas, ...b.bajas]);
  return s;
}
const P = new ORSet("P"); P.add("cafe");
const Q = new ORSet("Q"); Q.add("cafe");
console.log("bien :", serializar(ORSet.merge(P, Q)));
console.log("mal  :", serializar(mergeMalo(P, Q)));
console.log("conmutativa con el merge malo:",
  serializar(mergeMalo(P, Q)) === serializar(mergeMalo(Q, P)));
