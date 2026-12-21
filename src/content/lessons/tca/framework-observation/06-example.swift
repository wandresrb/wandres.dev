final class Sesion: Observable {
  private let _$observationRegistrar = ObservationRegistrar()
  private var _usuario = ""

  var usuario: String {
    get {
      _$observationRegistrar.access(self, keyPath: \.usuario)
      return _usuario
    }
    set {
      _$observationRegistrar.withMutation(of: self, keyPath: \.usuario) {
        _usuario = newValue
      }
    }
  }
}
