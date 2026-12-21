// Sin invariante: cada consumidor arrastra la comprobacion
case let .respuesta(texto, items):
  guard texto == state.consulta else { return .none }
  state.peticionesVivas -= 1
  state.cargando = state.peticionesVivas > 0
  state.resultados = items
  return .none

// Con invariante: no hay nada que dictaminar
case let .respuesta(items):
  state.cargando = false
  state.resultados = items
  return .none
