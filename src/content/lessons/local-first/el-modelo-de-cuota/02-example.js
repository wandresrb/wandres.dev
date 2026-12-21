// Todo esto consume del MISMO presupuesto: el del origen
const peticion = indexedDB.open("documentos", 1);
const cache = await caches.open("assets-v3");
const raiz = await navigator.storage.getDirectory(); // OPFS

// Un subdominio distinto es otro origen: otro presupuesto y otros datos
// https://app.ejemplo.com y https://cdn.ejemplo.com no comparten nada
