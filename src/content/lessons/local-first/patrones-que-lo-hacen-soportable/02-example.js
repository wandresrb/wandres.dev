async function importar(db, registros, { tam = 2000, onProgreso } = {}) {
  const fallidos = [];
  for (let i = 0; i < registros.length; i += tam) {
    const lote = registros.slice(i, i + tam);
    try {
      const tx = db.transaction("docs", "readwrite", { durability: "relaxed" });
      const store = tx.objectStore("docs");
      for (const r of lote) store.put(r);   // sin await dentro del bucle
      await esperar(tx);
    } catch (e) {
      fallidos.push({ desde: i, error: e }); // el lote revierte entero
    }
    onProgreso?.(i + lote.length, registros.length);
    await new Promise(r => setTimeout(r));   // deja respirar al hilo
  }
  return fallidos;
}
