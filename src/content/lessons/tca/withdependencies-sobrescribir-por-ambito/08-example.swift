// En una preview: mundo de muestra, sin red
#Preview {
  ListaView(
    store: Store(initialState: Lista.State()) {
      Lista()
    } withDependencies: {
      $0.clienteAPI.cargarArticulos = { Articulo.muestra }
    }
  )
}
