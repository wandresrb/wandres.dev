import PerfilFeature
import AjustesFeature
import ComposableArchitecture

@Reducer
public struct AppFeature {
  @ObservableState
  public struct State: Equatable {
    public var perfil = Perfil.State()
    public var ajustes = Ajustes.State()
    public init() {}
  }
  public enum Action {
    case perfil(Perfil.Action)
    case ajustes(Ajustes.Action)
  }
  public var body: some ReducerOf<Self> {
    Scope(state: \.perfil, action: \.perfil) { Perfil() }
    Scope(state: \.ajustes, action: \.ajustes) { Ajustes() }
    Reduce { state, action in
      // única lógica propia: coordinación entre features
      return .none
    }
  }
  public init() {}
}
