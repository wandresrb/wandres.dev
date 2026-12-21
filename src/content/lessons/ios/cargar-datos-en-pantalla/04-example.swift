struct ListaView: View {
    @State private var estado: Carga<[Item]> = .inicial

    var body: some View {
        switch estado {
        case .inicial, .cargando:
            ProgressView().task { await cargar() }
        case .exito(let items):
            List(items) { ItemRow(item: $0) }
        case .fallo(let error):
            ErrorView(error: error) { Task { await cargar() } }
        }
    }
}
