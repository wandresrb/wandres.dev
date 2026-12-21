// Una operacion compuesta es ruta mas operacion local
const op = { ruta: ["metadatos", "revisiones"], tipo: "incrementar", delta: 1 };

function aplicar(nodo, ruta, opLocal) {
  if (ruta.length === 0) return nodo.tipo.aplicar(nodo, opLocal);
  const [clave, ...resto] = ruta;
  const hijo = nodo.hijos[clave];
  return { ...nodo, hijos: { ...nodo.hijos, [clave]: aplicar(hijo, resto, opLocal) } };
}
