const { ORSet } = require("./orset.js");

// La baja no lleva contexto y mata tambien lo que no llego a ver
const A = new ORSet("A"), B = new ORSet("B");
A.add("leche");                      // A:1
const tB = B.add("leche");           // B:1, concurrente
const bajaSinContexto = new ORSet("A");
bajaSinContexto.bajas.add("A:1"); bajaSinContexto.bajas.add(tB);
const fin = ORSet.merge(ORSet.merge(A, B), bajaSinContexto);
console.log("baja sin contexto     -> vive leche:", fin.has("leche"));

// La baja lleva solo lo observado: la correcta
const C = new ORSet("A"), D = new ORSet("B");
C.add("leche"); D.add("leche");
C.remove("leche");                   // solo mata A:1
console.log("baja observada        -> vive leche:", ORSet.merge(C, D).has("leche"),
  "vivas:", ORSet.merge(C, D).vivas("leche"));
