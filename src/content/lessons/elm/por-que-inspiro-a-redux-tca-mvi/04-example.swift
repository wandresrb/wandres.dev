// TCA en Swift: Reducer con State y Action, y Effect como el Cmd de Elm
struct Contador: Reducer {
  struct State { var cuenta = 0 }
  enum Action { case incrementar, cargar, recibido(String) }

  func reduce(into state: inout State, action: Action) -> Effect<Action> {
    switch action {
    case .incrementar:
      state.cuenta += 1
      return .none
    case .cargar:
      // como el Cmd de Elm: describe el efecto, no lo ejecuta aqui
      return .run { enviar in await enviar(.recibido(try await pedir())) }
    case let .recibido(texto):
      return .none
    }
  }
}
