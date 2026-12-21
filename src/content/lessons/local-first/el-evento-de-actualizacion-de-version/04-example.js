function abrir(nombre, version) {
  const peticion = indexedDB.open(nombre, version);

  peticion.onblocked = () => {
    // Otra pestana sigue con la version antigua abierta
    avisar("Cierra las demas pestanas para completar la actualizacion");
  };

  peticion.onsuccess = () => {
    const db = peticion.result;
    // Contrato: si alguien pide actualizar, nos apartamos
    db.onversionchange = () => {
      db.close();
      avisar("La aplicacion se actualizo, recarga la pagina");
    };
  };

  return peticion;
}
