@DependencyClient
struct SesionCliente {
  var usuarioActual: @Sendable () -> Usuario?
  var actualizar: @Sendable (Usuario) async -> Void
}
