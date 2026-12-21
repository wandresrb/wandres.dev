struct ArticuloView: View {
  @Bindable var store: StoreOf<Articulo>

  var body: some View {
    Form { Text(store.texto) }
      .sheet(
        item: $store.scope(state: \.destination?.edicion, action: \.destination.edicion)
      ) { store in
        EdicionView(store: store)
      }
      .navigationDestination(
        item: $store.scope(state: \.destination?.autor, action: \.destination.autor)
      ) { store in
        AutorView(store: store)
      }
      .alert(
        $store.scope(state: \.destination?.confirmarBorrado, action: \.destination.confirmarBorrado)
      )
  }
}
