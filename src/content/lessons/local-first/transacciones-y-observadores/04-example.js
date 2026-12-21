doc.on("update", (update, origin, doc) => {
  // update es un Uint8Array listo para el transporte o para el disco
  if (origin !== "remoto") enviar(update);
});

doc.on("beforeTransaction", (transaccion, doc) => { /* ... */ });
doc.on("afterTransaction", (transaccion, doc) => { /* ... */ });
doc.on("beforeAllTransactions", (doc) => { /* ... */ });
doc.on("afterAllTransactions", (doc, transacciones) => { /* ... */ });
