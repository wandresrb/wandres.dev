peticion.onupgradeneeded = (evento) => {
  const db = evento.target.result;
  const tx = evento.target.transaction;

  switch (evento.oldVersion) {
    case 0:
      db.createObjectStore("notas", { keyPath: "id", autoIncrement: true });
    case 1:
      tx.objectStore("notas").createIndex("por_fecha", "creado");
    case 2: {
      // Migracion de datos dentro de la misma transaccion
      const cursorPeticion = tx.objectStore("notas").openCursor();
      cursorPeticion.onsuccess = () => {
        const cursor = cursorPeticion.result;
        if (!cursor) return;
        const nota = cursor.value;
        if (nota.etiquetas === undefined) {
          nota.etiquetas = [];
          cursor.update(nota);
        }
        cursor.continue();
      };
    }
  }
};
