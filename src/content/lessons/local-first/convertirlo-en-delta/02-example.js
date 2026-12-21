const d1 = new ORSet("X"); d1.altas.set("a", new Set(["A:1"]));
const d2 = new ORSet("X"); d2.altas.set("b", new Set(["A:2"]));
const d3 = new ORSet("X"); d3.bajas.add("A:1");
const ordenes = [[d1,d2,d3],[d3,d2,d1],[d2,d3,d1],[d3,d1,d2]];
const huellas = new Set(ordenes.map(
  (o) => serializar(o.reduce((s, d) => ORSet.merge(s, d), new ORSet("B")))
));
console.log("ordenes de deltas:", ordenes.length, "estados distintos:", huellas.size);
console.log("estado:", [...huellas][0]);
