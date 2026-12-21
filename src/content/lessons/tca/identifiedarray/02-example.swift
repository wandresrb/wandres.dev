// Frágil: la acción viaja con una posición
enum Action {
  case filaAparecio(Int)
  case respuestaLlegada(Int, String)
}

case let .respuestaLlegada(indice, texto):
  state.filas[indice].texto = texto  // ¿sigue siendo la misma fila?
  return .none
