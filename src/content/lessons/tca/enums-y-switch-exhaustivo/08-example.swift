enum Action {
  case view(View)
  case interna(Interna)
  case delegate(Delegate)

  enum View: Equatable {
    case aparecio
    case guardarPulsado
  }
  enum Interna {
    case guardadoCompletado(Result<Void, any Error>)
  }
  enum Delegate: Equatable {
    case elementoGuardado(Item.ID)
  }
}
