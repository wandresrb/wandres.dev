@Reducer
struct Perfil {
  @ObservableState
  struct State: Equatable {
    var nombre: String = ""
    var edad: Int = 0
    var favoritos: [Articulo] = []
    var cargando: Bool = false
  }
  // ...
}
