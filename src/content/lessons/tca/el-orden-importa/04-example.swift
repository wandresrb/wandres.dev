// INCORRECTO: el padre corre antes y lee un valor obsoleto.
var body: some ReducerOf<Self> {
  Reduce { state, action in
    if case .formulario(.guardarPulsado) = action {
      state.ultimoNombre = state.formulario.nombre   // todavia el valor viejo
    }
    return .none
  }
  Scope(state: \.formulario, action: \.formulario) { Formulario() }
}

// CORRECTO: el hijo muta primero, el padre observa el resultado.
var body: some ReducerOf<Self> {
  Scope(state: \.formulario, action: \.formulario) { Formulario() }
  Reduce { state, action in
    if case .formulario(.guardarPulsado) = action {
      state.ultimoNombre = state.formulario.nombre   // ya normalizado por el hijo
    }
    return .none
  }
}
