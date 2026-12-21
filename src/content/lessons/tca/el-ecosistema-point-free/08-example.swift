@MainActor @Observable
final class ListadoModel {
  @ObservationIgnored @Dependency(\.api) var api
  @ObservationIgnored @Shared(.appStorage("orden")) var orden = Orden.fecha

  var destino: Destino?
  var filas: [Fila] = []

  @CasePathable
  enum Destino {
    case editor(EditorModel)
    case borrado(AlertState<Confirmacion>)
  }

  func tocoEditar(_ fila: Fila) { destino = .editor(EditorModel(fila: fila)) }
}

struct ListadoView: View {
  @Bindable var model: ListadoModel

  var body: some View {
    List { /* ... */ }
      .sheet(item: $model.destino.editor) { EditorView(model: $0) }
      .alert($model.destino.borrado) { await model.confirmo($0) }
  }
}
