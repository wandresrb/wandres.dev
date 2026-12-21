// Paso 1: el estado del hijo se anida, pero el padre expone puentes.
@ObservableState
struct State: Equatable {
  var edicion = Edicion.State()
  var articulos: IdentifiedArrayOf<Articulo> = []

  // Puente temporal: se borra en el paso 5.
  var borrador: String {
    get { edicion.borrador }
    set { edicion.borrador = newValue }
  }
}
