// Variante resumida: en lugar de guardar las muertas, se deducen del vector
function cubierta(vector, etiqueta) {
  const [replica, n] = etiqueta.split(":");
  return (vector[replica] ?? 0) >= Number(n);
}

function estaMuerta(estado, e, etiqueta) {
  const vivasDelElemento = estado.altas.get(e) ?? new Set();
  return cubierta(estado.vector, etiqueta) && !vivasDelElemento.has(etiqueta);
}

const estado = { vector: { A: 5, B: 2 }, altas: new Map([["cafe", new Set(["A:4"])]]) };
estaMuerta(estado, "cafe", "A:2");   // true: cubierta y ausente
estaMuerta(estado, "cafe", "A:4");   // false: sigue viva
estaMuerta(estado, "cafe", "A:9");   // false: aun no la hemos visto
