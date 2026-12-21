// Inventario del origen: que hay realmente ahi dentro
const bases = await indexedDB.databases();   // nombre y version de cada base
const nombresDeCache = await caches.keys();  // incluye versiones antiguas

console.table(bases);
for (const nombre of nombresDeCache) {
  const c = await caches.open(nombre);
  console.log(nombre, (await c.keys()).length, "entradas");
}
