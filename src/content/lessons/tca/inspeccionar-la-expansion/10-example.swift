enum State {
  case detalle(Detalle.State)
  case ajustes(Ajustes.State)
}

enum Action {
  case detalle(Detalle.Action)
  case ajustes(Ajustes.Action)
}

static var body: some ReducerOf<Self> {
  Scope(state: \.detalle, action: \.detalle) { Detalle() }
  Scope(state: \.ajustes, action: \.ajustes) { Ajustes() }
}
