import { openDB } from "idb";

const db = await openDB("app", 3, {
  upgrade(db, anterior, nueva, tx) {
    if (anterior < 1) {
      const s = db.createObjectStore("docs", { keyPath: "id" });
      s.createIndex("porAutor", "autorId");
    }
    if (anterior < 3) tx.objectStore("docs").createIndex("porFecha", "actualizado");
  },
});

// Atajos que abren su propia transaccion, para operaciones sueltas.
const doc = await db.get("docs", 7);

// Y la transaccion explicita para los lotes, con el patron correcto.
const tx = db.transaction("docs", "readwrite", { durability: "relaxed" });
for (const r of lote) tx.store.put(r);   // sin await dentro del bucle
await tx.done;                            // una sola confirmacion
