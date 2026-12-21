// actualizar un campo anidado sin mutar: copia el camino, comparte el resto
assign(({ context, event }) => ({
  usuario: { ...context.usuario, nombre: event.nombre },   // objeto nuevo arriba
  etiquetas: context.etiquetas,                             // referencia intacta abajo
}))
