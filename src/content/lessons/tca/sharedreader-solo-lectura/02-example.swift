@Reducer
struct Cabecera {
  @ObservableState
  struct State: Equatable {
    @SharedReader var usuario: Usuario     // lee y observa; no muta
    var expandida = false
  }
}

// En el padre, que sí posee la caja escribible:
state.cabecera = Cabecera.State(usuario: SharedReader($usuario))
