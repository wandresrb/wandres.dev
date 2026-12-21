@Reducer
public struct Perfil {
  @ObservableState
  public struct State: Equatable {
    public var nombre = ""
    public init() {}                  // sin esto, el padre no puede construirlo
  }
  public enum Action: ViewAction {
    case view(View)
    public enum View { case aparecio }
  }
  public init() {}
  public var body: some ReducerOf<Self> { Reduce { _, _ in .none } }
}
