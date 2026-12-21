@ObservableState
struct State: Equatable {
  @Shared(.fileStorage(.documentsDirectory.appending(component: "notas.json")))
  var notas: IdentifiedArrayOf<Nota> = []
}

struct Nota: Codable, Equatable, Identifiable, Sendable {
  let id: UUID
  var titulo: String
  var cuerpo: String
  var actualizada: Date
}
