List {
    ForEach(articulos) { articulo in
        FilaArticulo(articulo: articulo)
            .listRowInsets(EdgeInsets(top: 8, leading: 16, bottom: 8, trailing: 16))
            .listRowBackground(articulo.leido ? Color.clear : Color.accentColor.opacity(0.08))
            .listRowSeparator(.hidden)
            .listRowSeparatorTint(.secondary)
    }
    .listSectionSeparator(.hidden, edges: .bottom)
}
.listStyle(.plain)
.listRowSpacing(8)
.scrollContentBackground(.hidden)
.background(Color.fondoApp)
