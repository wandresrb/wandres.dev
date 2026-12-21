#Preview("Arrancando con el editor abierto") {
  InventarioView(
    store: Store(
      initialState: Inventario.State(
        articulos: [.prueba],
        destino: .editar(Editor.State(borrador: .prueba))
      )
    ) {
      Inventario()
    }
  )
}
