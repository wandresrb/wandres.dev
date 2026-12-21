struct VistaBusqueda: View {
  @Bindable var store: StoreOf<Busqueda>

  var body: some View {
    List(store.items) { item in
      Text(item.titulo)
    }
    .task { await store.send(.aparecio).finish() }
  }
}
