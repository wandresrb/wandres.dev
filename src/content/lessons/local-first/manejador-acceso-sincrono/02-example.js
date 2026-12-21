// Dentro de un Web Worker
const raiz = await navigator.storage.getDirectory();
const fichero = await raiz.getFileHandle('datos.sqlite3', { create: true });

// La creacion del manejador SI devuelve una promesa
const h = await fichero.createSyncAccessHandle();

// A partir de aqui, ninguna operacion devuelve una promesa
const cabecera = new Uint8Array(100);
const leidos = h.read(cabecera, { at: 0 });   // devuelve un numero, ya
h.write(cabecera, { at: 4096 });              // devuelve un numero, ya
h.close();
