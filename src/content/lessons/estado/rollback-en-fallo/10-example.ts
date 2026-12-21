// Un snapshot por mutacion en vuelo, indexado por su id
const snapshots = new Map<string, Estado>();

function alMutar(mutId: string, actual: Estado) {
  snapshots.set(mutId, structuredClone(actual)); // su propio pasado
}
function alFallar(mutId: string) {
  restaurar(snapshots.get(mutId)!); // exactamente el pasado que le toca
  snapshots.delete(mutId);
}
