struct Editor: View {
    @State private var seleccion: Nota.ID?     // identificador, no objeto
    @State private var ruta: [RutaDetalle] = []  // historial representable

    var body: some View {
        NavigationSplitView {
            List(notas, selection: $seleccion) { Text($0.titulo) }
        } detail: {
            NavigationStack(path: $ruta) { Detalle(id: seleccion) }
        }
    }
}
