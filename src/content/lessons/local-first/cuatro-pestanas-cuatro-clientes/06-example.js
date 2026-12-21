// La pestana que quiere migrar
const req = indexedDB.open('app', 3);

req.onblocked = () => {
  // Otra conexion sigue abierta: esto NO es un error, es una espera
  avisar('Cierra las demas pestanas de la aplicacion para continuar');
};

// En TODAS las pestanas, desde el primer dia y sin excepcion
db.onversionchange = () => {
  db.close();                 // ceder el paso: sin esto, la otra nunca migra
  interfazEnSoloLectura('La aplicacion se ha actualizado. Recarga la pagina.');
};
