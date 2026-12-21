@Reducer
struct Busqueda {
  enum Action {
    case consultaCambiada(String)
    case buscarPulsado
    case resultadosRecibidos(Result<[Item], any Error>)
    case resultadoSeleccionado(id: Item.ID)
    case borrarPulsado
  }
}
