// Cuatro variantes de la MISMA carga. La diferencia entre dos de ellas
// aisla exactamente una capa de coste.
const variantes = {
  soloClonado:  () => registros.forEach(r => structuredClone(r)),
  sinIndices:   () => escribirEn(dbSinIndices, registros),
  conIndices:   () => escribirEn(dbConIndices, registros),
  estricta:     () => escribirEn(dbConIndices, registros, { durability: "strict" }),
};
// clonado = soloClonado
// indices = conIndices - sinIndices
// disco   = estricta - conIndices
// resto   = sinIndices - soloClonado  (transaccion, IPC, motor)
