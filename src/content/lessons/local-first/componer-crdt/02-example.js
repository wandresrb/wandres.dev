// Producto de dos estructuras convergentes: la union es puntual
function unirProducto(unirA, unirB) {
  return (x, y) => [unirA(x[0], y[0]), unirB(x[1], y[1])];
}

// Y se generaliza a un registro con campos fijos sin cambiar nada
function unirRegistro(politicas) {
  return (x, y) => {
    const salida = {};
    for (const campo of Object.keys(politicas)) {
      salida[campo] = politicas[campo](x[campo], y[campo]);
    }
    return salida;
  };
}
