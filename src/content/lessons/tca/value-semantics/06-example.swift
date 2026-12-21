@ObservableState
struct State: Equatable {
  var items: IdentifiedArrayOf<Item> = []   // el buffer se comparte hasta escribir
  var filtro = ""
  var seleccion: Item.ID?
}
