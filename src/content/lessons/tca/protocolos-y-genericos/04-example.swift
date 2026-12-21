public typealias ReducerOf<R: Reducer> = Reducer<R.State, R.Action>

// Una función que envuelve cualquier reducer del dominio de Contador:
func instrumentado<R: Reducer<Contador.State, Contador.Action>>(
  _ reducer: R
) -> some ReducerOf<Contador> {
  Reduce { state, action in
    print("acción:", action)
    return reducer.reduce(into: &state, action: action)
  }
}
