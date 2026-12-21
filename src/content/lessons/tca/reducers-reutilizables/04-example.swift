var body: some ReducerOf<Self> {
  Scope(state: \.productos, action: \.productos) {
    Buscador<Producto>(buscar: { try await catalogo.buscar($0) })
  }
  Scope(state: \.usuarios, action: \.usuarios) {
    Buscador<Usuario>(buscar: { try await directorio.buscar($0) })
  }
  Reduce { state, action in ... }
}
