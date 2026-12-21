const { ORSet, serializar } = require("./orset.js");

function escenario() {
  const A = new ORSet("A");
  A.add("pan"); A.add("cafe");
  const B = ORSet.merge(new ORSet("B"), A);   // B parte de lo que vio de A
  B.add("te"); B.remove("pan");
  const C = new ORSet("C");
  C.add("cafe"); C.add("sal");                // C anade cafe sin saber de A
  return { A, B, C };
}

let fallos = 0;
function comprobar(nombre, izq, der) {
  const ok = serializar(izq) === serializar(der);
  if (!ok) fallos += 1;
  console.log((ok ? "OK  " : "FALLA ") + nombre);
}
