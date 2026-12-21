struct Auditada<Base: Reducer>: Reducer {
  let base: Base
  let registrar: @Sendable (Base.Action) -> Void

  init(
    registrar: @escaping @Sendable (Base.Action) -> Void,
    @ReducerBuilder<Base.State, Base.Action> base: () -> Base
  ) {
    self.registrar = registrar
    self.base = base()
  }

  func reduce(into state: inout Base.State, action: Base.Action) -> Effect<Base.Action> {
    registrar(action)
    return base.reduce(into: &state, action: action)
  }
}

extension Reducer {
  func auditada(_ registrar: @escaping @Sendable (Action) -> Void) -> Auditada<Self> {
    Auditada(registrar: registrar) { self }
  }
}
