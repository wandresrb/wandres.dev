// El mismo código, dos orígenes: dos árboles que jamás se cruzan.
const raiz = await navigator.storage.getDirectory();
await raiz.getFileHandle('marca.txt', { create: true });

for await (const nombre of raiz.keys()) console.log(nombre);
// en https://app.ejemplo.com  → ['marca.txt']
// en https://www.ejemplo.com  → []
