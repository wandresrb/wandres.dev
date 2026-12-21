struct ClienteUbicacion {
  var actualizaciones: @Sendable () -> AsyncStream<Posicion>
}

extension ClienteUbicacion: DependencyKey {
  static let liveValue = Self(
    actualizaciones: {
      let (stream, continuation) = AsyncStream.makeStream(of: Posicion.self)
      let observador = Observador { posicion in continuation.yield(posicion) }
      continuation.onTermination = { _ in observador.detener() }
      observador.empezar()
      return stream
    }
  )
}
