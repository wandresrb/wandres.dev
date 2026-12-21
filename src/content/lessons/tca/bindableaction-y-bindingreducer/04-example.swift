// Correcto: cuando tu Reduce corre, el valor nuevo YA esta en el estado
var body: some ReducerOf<Self> {
  BindingReducer()
  Reduce { state, action in
    switch action {
    case .binding(\.correo):
      state.correoValido = state.correo.contains("@")
      return .none
    default:
      return .none
    }
  }
}

// Incorrecto: tu Reduce lee el valor ANTERIOR, la escritura aun no ocurrio
var body: some ReducerOf<Self> {
  Reduce { state, action in /* ... */ }
  BindingReducer()
}
