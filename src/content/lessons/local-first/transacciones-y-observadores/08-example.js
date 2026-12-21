const tareas = doc.getArray("tareas");

// Superficial: solo cambios en la propia lista
tareas.observe((evento, transaccion) => {
  evento.delta;   // retener, insertar, borrar
  evento.target;  // el tipo que cambio
});

// Profundo: cambios en la lista o dentro de cualquier tarea anidada
tareas.observeDeep((eventos, transaccion) => {
  for (const evento of eventos) {
    evento.path;         // ruta desde el observado hasta el que cambio
    evento.currentTarget; // el tipo donde se registro el observador
    evento.changes;      // added, deleted, delta y keys
  }
});
