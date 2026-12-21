struct InventarioView: View {
  @Bindable var store: StoreOf<Inventario>

  var body: some View {
    List {
      ForEach(store.articulos) { articulo in
        Button(articulo.nombre) { store.send(.articuloPulsado(articulo.id)) }
      }
    }
    .sheet(item: $store.scope(state: \.detalle, action: \.detalle)) { detalleStore in
      DetalleView(store: detalleStore)
    }
  }
}
