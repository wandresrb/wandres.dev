const prometer = (peticion) =>
  new Promise((resolver, rechazar) => {
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  });

const terminada = (tx) =>
  new Promise((resolver, rechazar) => {
    tx.oncomplete = () => resolver();
    tx.onabort = () => rechazar(tx.error);
    tx.onerror = () => rechazar(tx.error);
  });

async function guardarLote(db, notas) {
  const tx = db.transaction("notas", "readwrite");
  const store = tx.objectStore("notas");
  // Todas las peticiones se emiten en el mismo turno
  const escrituras = notas.map((n) => prometer(store.put(n)));
  await Promise.all(escrituras);
  await terminada(tx); // solo aqui hay durabilidad
  return escrituras.length;
}
