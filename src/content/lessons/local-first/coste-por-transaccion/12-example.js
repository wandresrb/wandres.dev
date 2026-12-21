// Reanudable e idempotente: la clave la fija el dato, no el contador.
const tx = db.transaction(["docs", "meta"], "readwrite");
for (const r of lote) tx.objectStore("docs").put(r, /* keyPath: r.id */);
tx.objectStore("meta").put({ clave: "importado", hasta: i + lote.length });
await esperar(tx);   // avance y datos, atomicos entre si
