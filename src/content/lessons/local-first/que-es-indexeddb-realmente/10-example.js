const peticion = indexedDB.open("cuaderno", 1);

peticion.onupgradeneeded = (evento) => {
  const db = evento.target.result;
  const notas = db.createObjectStore("notas", { keyPath: "id" });
  notas.createIndex("por_fecha", "creado");
};

peticion.onsuccess = (evento) => {
  const db = evento.target.result;
  const tx = db.transaction("notas", "readonly");
  const lectura = tx.objectStore("notas").get(7);
  lectura.onsuccess = () => console.log(lectura.result);
};

peticion.onerror = () => console.error(peticion.error);
