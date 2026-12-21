struct FilaExpandible: View {
    @State private var abierta = false      // se pierde si la fila sale del arbol

    var body: some View {
        DisclosureGroup("Detalle", isExpanded: $abierta) { Contenido() }
    }
}
