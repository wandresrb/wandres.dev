// La projection deriva un store de una fuente async con grano fino por hoja:
// leer una propiedad suspende solo si esa propiedad aun no llego.
const vista = createProjection((borrador) => {
  borrador.usuario = usuarioAsync();
  borrador.total = calcularTotal(itemsAsync());
});
