const tx = db.transaction("notas", "readonly");
const peticion = tx.objectStore("notas").openCursor();

peticion.onsuccess = () => {
  const cursor = peticion.result;
  if (!cursor) return; // fin del recorrido
  procesar(cursor.value);
  cursor.continue();   // reencola la misma peticion
};
