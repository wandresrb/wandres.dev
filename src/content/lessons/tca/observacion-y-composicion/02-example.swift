@Reducer
struct Padre {
  @ObservableState
  struct State: Equatable {
    var cabecera = Cabecera.State()
    var filas: IdentifiedArrayOf<Fila.State> = []
    @Presents var destino: Destino.State?
  }
  enum Action {
    case cabecera(Cabecera.Action)
    case filas(IdentifiedActionOf<Fila>)
    case destino(PresentationAction<Destino.Action>)
  }
  @Reducer
  enum Destino {
    case detalle(Detalle)
    case ajustes(Ajustes)
  }
}
