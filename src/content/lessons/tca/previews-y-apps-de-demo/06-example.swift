#Preview("Vacio") {
  PerfilView(store: Store(initialState: Perfil.State()) { Perfil() })
}

#Preview("Cargando") {
  PerfilView(
    store: Store(initialState: Perfil.State(cargando: true)) { Perfil() }
      withDependencies: { $0.apiClient.perfil = { _ in try await Task.never() } }
  )
}

#Preview("Error de red") {
  PerfilView(
    store: Store(initialState: Perfil.State()) { Perfil() }
      withDependencies: { $0.apiClient.perfil = { _ in throw ErrorRed.sinConexion } }
  )
}
