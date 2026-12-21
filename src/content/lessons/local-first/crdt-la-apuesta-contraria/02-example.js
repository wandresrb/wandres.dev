// La operacion no lleva indice sino identidad de los vecinos
const insercion = {
  id: "r2.17",          // quien lo creo y su contador local
  valor: "X",
  izquierda: "r1.4",    // ancla estable, no una posicion
  derecha: "r1.5",
};

// Borrar no elimina: marca. La identidad sigue siendo un ancla valida
const borrado = { tipo: "marcarMuerto", id: "r1.4" };
