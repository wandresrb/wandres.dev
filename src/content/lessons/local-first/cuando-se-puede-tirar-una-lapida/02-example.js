// Frontera de estabilidad: el minimo por componentes de todos los vectores
function frontera(vectores) {
  const claves = new Set(vectores.flatMap(Object.keys));
  const min = {};
  for (const k of claves) min[k] = Math.min(...vectores.map((v) => v[k] ?? 0));
  return min;
}

const vistos = [{ A: 9, B: 4, C: 7 }, { A: 7, B: 4, C: 7 }, { A: 9, B: 2, C: 7 }];
frontera(vistos);            // A siete, B dos, C siete

const estable = (op, f) => (f[op.replica] ?? 0) >= op.seq;
estable({ replica: "A", seq: 7 }, frontera(vistos));   // true
estable({ replica: "B", seq: 3 }, frontera(vistos));   // false
