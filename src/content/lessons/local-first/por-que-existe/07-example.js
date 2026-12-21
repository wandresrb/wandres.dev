// OPFS: los mismos 4 KiB, sin capas intermedias.
const archivo = await manejador.getFile();
const pagina = await archivo.slice(5000 * 4096, 5001 * 4096).arrayBuffer();
