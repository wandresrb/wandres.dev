// La misma escritura, el mismo codigo, en ambos modos
const tx = db.transaction("notas", "readwrite");
await tx.objectStore("notas").put(nota);

// Lo unico que cambia es una propiedad del cubo del origen
const esPersistente = await navigator.storage.persisted();
console.log(esPersistente ? "exento de desalojo" : "best-effort");
