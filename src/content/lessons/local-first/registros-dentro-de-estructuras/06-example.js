// Contador replicado: cada replica lleva su total y la fusion toma el maximo
function fusionarContador(a, b) {
  const r = { ...a };
  for (const k of Object.keys(b)) r[k] = Math.max(r[k] ?? 0, b[k]);
  return r;
}

// INCORRECTO: el registro trata al contador como un valor opaco
function fusionarRegistroOpaco(a, b) {
  return menor(a.sello, b.sello) ? b : a;
}

const enA = { oid: "c1", sello: sA, valor: { A: 7, B: 5 } }; // A sumo dos
const enB = { oid: "c1", sello: sB, valor: { A: 5, B: 8 } }; // B sumo tres

fusionarRegistroOpaco(enA, enB).valor; // -> un lado entero: se pierden dos o tres
fusionarContador(enA.valor, enB.valor); // -> A siete y B ocho: no se pierde nada
