const computacion = {
  fn,                        // el cuerpo
  fuentes: new Set(),        // de quien leo, descubierto al ejecutar
  estado: SUCIO,             // limpio, quiza sucio, sucio
  valor: undefined,          // lo ultimo que devolvio
};
