async function importar(db, registros, tam = 2000) {
  for (let i = 0; i < registros.length; i += tam) {
    const lote = registros.slice(i, i + tam);
    const tx = db.transaction("docs", "readwrite", { durability: "relaxed" });
    const store = tx.objectStore("docs");
    for (const r of lote) store.put(r);
    await esperar(tx);                       // una confirmacion por lote
    reportar(i + lote.length, registros.length);
    await new Promise(r => setTimeout(r));   // cede el hilo entre lotes
  }
}
