// El actualizador recibe (valorActual, rutaRecorrida)
const incrementar = (v: number, ruta: (string | number)[]) => {
  console.debug("escribiendo en", ruta.join("."));
  return v + 1;
};

setEstado("carrito", "total", incrementar); // ruta: carrito.total
