const { ORSet, serializar } = require("./orset.js");

const A = new ORSet("A");
const B = new ORSet("B");
let paso = 0;
function traza(que) {
  paso += 1;
  const f = (s) => `[${s.values().join(",") || "vacio"}] ` +
    `vivas=${JSON.stringify(s.vivas("leche"))} bajas=${JSON.stringify([...s.bajas])}`;
  console.log(`${paso}. ${que}`);
  console.log(`   A: ${f(A)}`);
  console.log(`   B: ${f(B)}`);
}

traza("estado inicial, las dos replicas vacias y sincronizadas");
const t1 = A.add("leche");
traza(`A anade leche con etiqueta ${t1}`);
const muertas = A.remove("leche");
traza(`A retira leche y mata exactamente ${JSON.stringify(muertas)}`);
const t2 = B.add("leche");
traza(`B, sin haber recibido nada, anade leche con etiqueta ${t2}`);
