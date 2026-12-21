@Reducer
struct Resena {
  enum Action {
    case delegate(Delegate)
    case bloquearPulsado
    case borrarPulsado

    @CasePathable
    enum Delegate: Equatable {
      case autorBloqueado(Autor.ID)
      case resenaBorrada(Resena.ID)
    }
  }
  // el hijo emite pero nunca maneja lo suyo
}
