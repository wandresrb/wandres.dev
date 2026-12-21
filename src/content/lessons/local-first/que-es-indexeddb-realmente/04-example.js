// Que bases existen para este origen
const bases = await indexedDB.databases();
// [{ name: "cuaderno", version: 3 }, ...]

// Borrado completo, tambien negociado como un cambio de version
const borrado = indexedDB.deleteDatabase("cuaderno");
borrado.onblocked = () => console.warn("hay conexiones abiertas");
