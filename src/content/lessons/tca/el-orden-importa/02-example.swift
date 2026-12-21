var body: some ReducerOf<Self> {
  Reduce { state, action in
    state.trazas.append("primero: \(state.contador)")
    state.contador += 1
    return .none
  }
  Reduce { state, action in
    state.trazas.append("segundo: \(state.contador)")   // ve el valor ya incrementado
    return .none
  }
}
