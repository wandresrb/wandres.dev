@ObservableState
struct State: Equatable {
  var email: String = ""
  var clave: String = ""
  var campoEnfocado: Campo? = nil

  enum Campo: Hashable { case email, clave }
}
