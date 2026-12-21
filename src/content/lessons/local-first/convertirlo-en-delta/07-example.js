function poblar(replica, elementos, retiradas) {
  const s = new ORSetDelta(replica);
  for (let i = 0; i < elementos; i++) {
    const e = "articulo-" + String(i).padStart(4, "0");
    const etiquetas = new Set(["R0:" + (i + 1)]);   // todos llevan el alta de R0
    if (i % 3 === 0) etiquetas.add("R1:" + (i + 1)).add("R2:" + (i + 1));  // altas independientes
    s.altas.set(e, etiquetas);
  }
  for (let i = 0; i < retiradas; i++) s.bajas.add("R0:" + (i + 1));
  s.drenar();
  return s;
}

const A = poblar("A", 500, 120);
console.log("elementos:", A.altas.size, "vivos:", A.values().length, "bajas:", A.bajas.size);
const completo = serializar(A);
console.log("estado completo:", completo.length, "bytes");

A.add("articulo-nuevo-1");
A.add("articulo-nuevo-2");
A.remove("articulo-0042");
const d = A.drenar();
console.log("delta de 3 operaciones:", serializar(d).length, "bytes");
console.log("delta:", serializar(d));
console.log("razon completo/delta:", (completo.length / serializar(d).length).toFixed(1), "a 1");
