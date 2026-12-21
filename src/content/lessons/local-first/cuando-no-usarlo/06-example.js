// Si tu consulta mas dura cabe aqui, no necesitas un planificador
const recientes = await db
  .transaction("notas")
  .objectStore("notas")
  .index("porFecha")
  .getAll(IDBKeyRange.lowerBound(desde), 50);
