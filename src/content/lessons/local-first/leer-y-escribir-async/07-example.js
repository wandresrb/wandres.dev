const archivo = await h.getFile();
archivo.size;           // bytes, sin haber leído ninguno
archivo.lastModified;   // milisegundos desde epoch

await archivo.text();          // AHORA sí: todo a memoria
await archivo.arrayBuffer();   // ídem, y como copia binaria

// Rango perezoso: slice no materializa nada.
const cabecera = await archivo.slice(0, 100).arrayBuffer();
