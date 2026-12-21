// Guardar por contenido: la clave sale del valor, no de quien escribe
async function guardar(almacen, bytes) {
  const resumen = await hash(bytes);  // sha256, blake3 u otra resistente
  almacen.set(resumen, bytes);        // escribir dos veces no cambia nada
  return resumen;                     // el nombre devuelto es el recibo
}

// Leer incluye siempre la comprobacion, porque es barata y cierra el ciclo
async function leer(almacen, resumen) {
  const bytes = almacen.get(resumen);
  if (await hash(bytes) !== resumen) throw new Error('bloque corrupto');
  return bytes;
}
