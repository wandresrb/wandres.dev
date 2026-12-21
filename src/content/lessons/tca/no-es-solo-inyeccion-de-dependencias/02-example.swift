// En la raiz: se decide el mundo
withDependencies {
  $0.clienteAPI = .enMemoria
} operation: {
  AppFeature()   // construye toda la jerarquia
}

// Cinco niveles mas abajo, sin que nadie lo haya pasado
@Reducer
struct DetalleArticulo {
  @Dependency(\.clienteAPI) var clienteAPI
}
