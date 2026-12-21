const fuente = {
  valor: 0,
  observadores: new Set(),   // quien depende de mi
  iguales: Object.is,        // como decido si un valor nuevo cuenta como cambio
};
