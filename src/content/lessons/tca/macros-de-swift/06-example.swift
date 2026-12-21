@ObservableState
struct State: Equatable {
  var cuenta = 0
}

// Expansión, en esencia: cada propiedad deja de ser almacenada
// y pasa a mediar sus accesos por un registrador interno.
// var cuenta: Int {
//   get { _$observationRegistrar.access(self, keyPath: \.cuenta); return _cuenta }
//   set { _$observationRegistrar.mutate(self, keyPath: \.cuenta, &_cuenta, newValue) }
// }
