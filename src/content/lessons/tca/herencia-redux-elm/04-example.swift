// Action es un enum: cada evento posible es un caso, y el switch debe cubrirlos todos.
enum Action: Equatable {
  case aparecer
  case botonMasPulsado
  case respuestaNumero(Int)
  case fallo(String)
}
