// Sin reducers, sin store: solo la costura testeable
@Observable
final class PerfilModel {
  @ObservationIgnored @Dependency(\.api) var api
  @ObservationIgnored @Dependency(\.continuousClock) var reloj
  var perfil: Perfil?
}
