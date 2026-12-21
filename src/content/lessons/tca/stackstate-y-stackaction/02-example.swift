@Reducer
struct Tienda {
  @Reducer
  enum Camino {
    case producto(Producto)
    case resena(Resena)
    case perfil(Perfil)
  }

  @ObservableState
  struct State: Equatable {
    var destacados: [Producto.Modelo] = []
    var camino = StackState<Camino.State>()
  }

  enum Action {
    case camino(StackActionOf<Camino>)
  }
}
