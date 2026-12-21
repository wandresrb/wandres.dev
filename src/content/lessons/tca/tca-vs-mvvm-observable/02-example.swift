@Observable
final class BuscadorModel {
  var consulta = "" { didSet { programar() } }
  var resultados: [Item] = []
  var cargando = false
  private var tarea: Task<Void, Never>?
  private let api: API
  private let reloj: any Clock<Duration>

  init(api: API, reloj: any Clock<Duration>) { self.api = api; self.reloj = reloj }
  private func programar() {
    tarea?.cancel()
    cargando = true
    tarea = Task { [consulta] in
      try? await reloj.sleep(for: .milliseconds(300))
      guard !Task.isCancelled else { return }
      resultados = (try? await api.buscar(consulta)) ?? []
      cargando = false
    }
  }
}
