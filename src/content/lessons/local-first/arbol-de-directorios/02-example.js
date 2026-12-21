const raiz = await navigator.storage.getDirectory();

const datos = await raiz.getDirectoryHandle('datos', { create: true });
const wal   = await datos.getFileHandle('journal.wal', { create: true });

// Sin la opción de creación, buscar algo que no existe es un error.
try {
  await raiz.getFileHandle('fantasma.bin');
} catch (e) {
  e.name;   // 'NotFoundError'
}
