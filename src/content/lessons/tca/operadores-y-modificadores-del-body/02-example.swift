// Alcance parcial: solo el segundo Reduce queda instrumentado.
var body: some ReducerOf<Self> {
  BindingReducer()
  Reduce { state, action in ... }
    ._printChanges()
}

// Alcance total: la cebolla envuelve la composicion entera.
var body: some ReducerOf<Self> {
  CombineReducers {
    BindingReducer()
    Reduce { state, action in ... }
  }
  ._printChanges()
}
