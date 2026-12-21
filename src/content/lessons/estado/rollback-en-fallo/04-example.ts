// Snapshot de una estructura: una copia, nunca la misma referencia
const anterior = structuredClone(tareas); // fotografia independiente
setTareas((prev) =>
  prev.map((t) => (t.id === id ? { ...t, hecha: !t.hecha } : t)),
);
// ...si la peticion falla: setTareas(anterior);
