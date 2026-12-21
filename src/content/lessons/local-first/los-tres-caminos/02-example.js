// Detectar y arbitrar son dos pasos distintos, y solo el segundo decide.
function fusionar(mio, ajeno) {
  const rel = comparar(mio.version, ajeno.version);
  if (rel === "precede") return ajeno;   // sucesion causal: no hay conflicto
  if (rel === "sucede") return mio;      // idem en el otro sentido
  // rel === "concurrente": aqui, y solo aqui, hay que decidir algo.
  return arbitrar(mio, ajeno);           // y toda decision puede ser la mala
}
