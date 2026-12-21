// En PerfilFeature: hablo hacia arriba, no hacia el lado
public enum Action {
  case delegate(Delegate)
  public enum Delegate: Equatable { case pidioCambiarTema(Tema) }
}

// En AppFeature: la unica pieza que conoce a las dos
case .perfil(.delegate(.pidioCambiarTema(let tema))):
  state.ajustes.tema = tema
  return .none
