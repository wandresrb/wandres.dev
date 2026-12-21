@Reducer
struct AppFeature {
  @ObservableState
  struct State: Equatable {
    var pestana: Pestana = .sesiones
    var listado = Listado.State()            // hijo permanente
    var ajustes = Ajustes.State()            // hijo permanente
    @Presents var destino: Destino.State?    // hijo opcional, uno de varios
    var ruta = StackState<Ruta.State>()      // hijos apilados

    @Shared(.fileStorage(.documentsDirectory.appending(component: "sesiones.json")))
    var sesiones: IdentifiedArrayOf<Sesion> = []   // dominio compartido, no feature
  }
}
