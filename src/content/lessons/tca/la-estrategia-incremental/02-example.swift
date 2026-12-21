@Reducer
struct EditarNota {
  @ObservableState
  struct State: Equatable {
    var texto: String
    var guardando = false
    var error: String?
    var guardado: Nota?
  }
  enum Action {
    case textoCambiado(String)
    case guardarPulsado
    case guardadoRecibido(Result<Nota, Error>)
    case delegate(Delegate)
    enum Delegate { case seGuardo(Nota) }
  }
  @Dependency(\.notasCliente) var notas
  var body: some ReducerOf<Self> {
    Reduce { estado, accion in
      switch accion {
      case let .textoCambiado(t):
        estado.texto = t
        return .none
      case .guardarPulsado:
        estado.guardando = true
        return .run { [texto = estado.texto] envio in
          await envio(.guardadoRecibido(Result { try await notas.guardar(texto) }))
        }
      case let .guardadoRecibido(.success(nota)):
        estado.guardando = false
        estado.guardado = nota
        return .send(.delegate(.seGuardo(nota)))
      case let .guardadoRecibido(.failure(fallo)):
        estado.guardando = false
        estado.error = fallo.localizedDescription
        return .none
      case .delegate:
        return .none
      }
    }
  }
}
