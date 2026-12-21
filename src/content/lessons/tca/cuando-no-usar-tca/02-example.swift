// La respuesta correcta cuando la pregunta es si esto merece la pena
struct BuscadorRapido: View {
  @State private var consulta = ""
  @State private var resultados: [Item] = []

  var body: some View {
    List(resultados) { Text($0.nombre) }
      .searchable(text: $consulta)
      .task(id: consulta) {
        try? await Task.sleep(for: .milliseconds(300))
        resultados = (try? await API.compartida.buscar(consulta)) ?? []
      }
  }
}
