// Aplicar tal cual: correcto solo si nada concurrente toco el prefijo
function esSeguraSinTransformar(remota, localesNoVistas) {
  return localesNoVistas.every((op) => op.indice >= remota.indice);
}

const remota = { tipo: "ins", indice: 3, valor: "X" };
esSeguraSinTransformar(remota, [{ tipo: "del", indice: 5 }]); // true
esSeguraSinTransformar(remota, [{ tipo: "del", indice: 1 }]); // false: corrimiento
