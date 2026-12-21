// La pantalla profunda es un valor, no una coreografía
Inventario.State(
  articulos: [articulo],
  destino: .detalle(Detalle.State(
    articulo: articulo,
    destino: .editar(Editor.State(borrador: articulo))
  ))
)
