@ObservableState
struct State: Equatable {
  var elementos: IdentifiedArrayOf<Elemento> = []
  var filtro = ""
  var pagina: Cursor?

  // Deriva identificadores, no copias de los modelos.
  var visibles: [Elemento.ID] {
    filtro.isEmpty
      ? Array(elementos.ids)
      : elementos.filter { $0.titulo.localizedStandardContains(filtro) }.map(\.id)
  }
}
