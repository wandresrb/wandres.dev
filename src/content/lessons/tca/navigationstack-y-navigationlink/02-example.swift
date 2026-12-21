struct TiendaView: View {
  @Bindable var store: StoreOf<Tienda>

  var body: some View {
    NavigationStack(
      path: $store.scope(state: \.camino, action: \.camino)
    ) {
      List(store.destacados) { producto in
        NavigationLink(state: Tienda.Camino.State.producto(Producto.State(id: producto.id))) {
          Text(producto.nombre)
        }
      }
      .navigationTitle("Destacados")
    } destination: { store in
      switch store.case {
      case let .producto(store): ProductoView(store: store)
      case let .resena(store): ResenaView(store: store)
      case let .perfil(store): PerfilView(store: store)
      }
    }
  }
}
