@DependencyClient
struct Analitica: Sendable {
  var registrar: @Sendable (_ evento: String) async -> Void
}
extension Analitica: DependencyKey {
  static let liveValue = Analitica { await SDKExterno.log($0) }
}

// En cualquier clase, sin reducers de por medio ni extension de DependencyValues
final class Carrito {
  @Dependency(Analitica.self) var analitica
  @Dependency(\.uuid) var uuid
  @Dependency(\.date.now) var ahora
}
