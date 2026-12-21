import Dexie from "dexie";

const db = new Dexie("app");
db.version(3).stores({
  docs: "id, autorId, actualizado, *etiquetas, [autorId+actualizado]",
});

// Consultas expresadas como intencion, no como recorrido de indice.
const recientes = await db.docs
  .where("[autorId+actualizado]")
  .between([3, desde], [3, hasta])
  .reverse()
  .limit(50)
  .toArray();

// Escritura por lotes en una sola transaccion, sin escribir el bucle.
await db.docs.bulkPut(lote);
