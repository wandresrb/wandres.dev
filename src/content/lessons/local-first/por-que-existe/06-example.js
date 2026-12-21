// Emulando un fichero sobre IndexedDB: leer la página 5000.
const tx = db.transaction('paginas', 'readonly');
const pagina = await comoPromesa(tx.objectStore('paginas').get(5000));
// coste: transacción + índice + clonado, para 4 KiB
