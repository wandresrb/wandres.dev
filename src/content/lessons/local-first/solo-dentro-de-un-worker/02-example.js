// En el hilo principal: TODO esto funciona
const raiz = await navigator.storage.getDirectory();
const fichero = await raiz.getFileHandle('datos.sqlite3', { create: true });
const blob = await fichero.getFile();
console.log(blob.size);

// Y esto NO
try {
  const h = await fichero.createSyncAccessHandle();
} catch (e) {
  console.error(e.name); // InvalidStateError
}
