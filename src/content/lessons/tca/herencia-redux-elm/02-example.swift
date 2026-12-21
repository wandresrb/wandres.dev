// La firma conceptual es la misma de Redux, escrita en Swift:
// (inout State, Action) -> Effect<Action>
var body: some ReducerOf<Self> {
  Reduce { state, action in
    switch action {
    case .botonMasPulsado:
      state.cuenta += 1
      return .none          // sin efecto: solo cambia el estado
    case .respuestaNumero(let n):
      state.cuenta = n
      return .none
    }
  }
}
