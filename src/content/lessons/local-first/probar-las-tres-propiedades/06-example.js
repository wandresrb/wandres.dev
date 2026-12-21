const ordenes = [[A,B,C],[A,C,B],[B,A,C],[B,C,A],[C,A,B],[C,B,A]];
const huellas = new Set(ordenes.map(
  ([x, y, z]) => serializar(ORSet.merge(ORSet.merge(x, y), z))
));
console.log("ordenes de entrega probados:", ordenes.length, "estados distintos:", huellas.size);
console.log("estado comun:", [...huellas][0]);
console.log(fallos === 0 ? "TODO CORRECTO" : fallos + " FALLOS");
