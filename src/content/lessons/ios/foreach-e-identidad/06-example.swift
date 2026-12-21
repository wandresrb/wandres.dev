struct FilaArticulo: View {
    let articulo: Articulo
    @State private var expandida = false   // su vida es la vida de la identidad

    var body: some View {
        VStack(alignment: .leading) {
            Text(articulo.titulo).font(.headline)
            if expandida { Text(articulo.resumen) }
        }
        .onTapGesture { withAnimation { expandida.toggle() } }
    }
}
