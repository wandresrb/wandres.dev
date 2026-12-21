const computacion = {
  fn,                        // el cuerpo a reejecutar
  fuentes: new Set(),        // de quien leo
  observadores: new Set(),   // quien me lee, vacio si soy un efecto
  estado: 2,                 // limpio, quiza sucio, sucio
  valor: undefined,
};
