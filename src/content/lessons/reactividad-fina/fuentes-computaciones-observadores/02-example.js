const fuente = {
  valor: undefined,          // el dato
  observadores: new Set(),   // quien depende de mi
  iguales: Object.is,        // que cuenta como cambio
};
