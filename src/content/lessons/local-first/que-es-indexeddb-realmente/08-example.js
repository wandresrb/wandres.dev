const tx = db.transaction(["documentos", "autores"], "readonly");
const docs = tx.objectStore("documentos");
const autores = tx.objectStore("autores");

const listado = docs.index("por_libreta").getAll("trabajo");
listado.onsuccess = () => {
  // Segunda ronda: una lectura por identificador, misma transaccion
  for (const doc of listado.result) {
    const a = autores.get(doc.autorId);
    a.onsuccess = () => enlazar(doc, a.result);
  }
};
