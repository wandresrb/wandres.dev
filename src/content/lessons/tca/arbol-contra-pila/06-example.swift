// Árbol: el hueco opcional alimenta un modificador de presentación
.sheet(item: $store.scope(state: \.destino?.anadir, action: \.destino.anadir)) { store in
  FormularioItemView(store: store)
}

// Pila: la colección alimenta el NavigationStack
NavigationStack(path: $store.scope(state: \.camino, action: \.camino)) {
  InicioView(store: store.scope(state: \.inicio, action: \.inicio))
} destination: { store in
  switch store.case {
  case let .perfil(store): PerfilView(store: store)
  case let .publicacion(store): PublicacionView(store: store)
  }
}
