// MAL: una transaccion por registro. Mil veces el ritual completo.
for (const doc of documentos) {
  const tx = db.transaction("docs", "readwrite");
  tx.objectStore("docs").put(doc);
  await esperar(tx);                 // mil confirmaciones
}

// MAL TAMBIEN: una sola transaccion, pero esperando cada peticion.
const tx = db.transaction("docs", "readwrite");
for (const doc of documentos) {
  await esperar(tx.objectStore("docs").put(doc)); // mil vueltas al bucle de eventos
}

// BIEN: emite todo en la misma vuelta, espera una sola vez al final.
const tx = db.transaction("docs", "readwrite");
const store = tx.objectStore("docs");
for (const doc of documentos) store.put(doc);     // sin await: se encolan
await esperar(tx);                                 // una confirmacion
