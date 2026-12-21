// La isla formal se presenta desde una app que no lo es
struct AjustesView: View {          // pantalla en patron MV, sin reducers
    @Environment(Sesion.self) private var sesion
    @State private var mostrandoEditor = false

    var body: some View {
        Button("Editar nota") { mostrandoEditor = true }
            .sheet(isPresented: $mostrandoEditor) {
                EditorView(store: Store(initialState: Editor.State()) { Editor() })
            }
    }
}
