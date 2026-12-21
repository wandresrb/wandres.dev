// Pagina siguiente a partir de la ultima posicion vista
function pagina(indice, limite, ultimaClave, ultimaPrimaria) {
  const rango = ultimaClave === undefined
    ? null
    : IDBKeyRange.lowerBound(ultimaClave);
  const peticion = indice.openCursor(rango, "next");
  const filas = [];
  let primerAvance = ultimaClave !== undefined;

  peticion.onsuccess = () => {
    const cursor = peticion.result;
    if (!cursor) return entregar(filas);
    if (primerAvance) {
      primerAvance = false;
      // Indice no unico: retomar por la pareja clave mas clave primaria
      return cursor.continuePrimaryKey(ultimaClave, ultimaPrimaria);
    }
    filas.push(cursor.value);
    if (filas.length === limite) return entregar(filas, cursor);
    cursor.continue();
  };
}
