struct State: ObservableState, Equatable {
  var _$observationRegistrar = ObservationStateRegistrar()   // struct con una referencia dentro
  var _$id: ObservableStateID { _$observationRegistrar.id }

  private var _nombre = ""
  var nombre: String {
    get {
      _$observationRegistrar.access(self, keyPath: \.nombre)
      return _nombre
    }
    set {
      _$observationRegistrar.mutate(&self, keyPath: \.nombre, &_nombre, newValue, isIdentityEqual: ==)
    }
  }
}
