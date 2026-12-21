struct BusquedaView: View {
    @State private var termino = ""
    @State private var resultados: [Item] = []

    var body: some View {
        List(resultados) { ItemRow(item: $0) }
            .searchable(text: $termino)
            .task(id: termino) {
                try? await Task.sleep(for: .milliseconds(300))  // debounce
                resultados = (try? await api.buscar(termino)) ?? []
            }
    }
}
