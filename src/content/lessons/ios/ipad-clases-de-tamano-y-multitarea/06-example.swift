Text(cuerpo)
    .frame(maxWidth: 680)                       // medida legible, no ancho de pantalla

LazyVGrid(columns: [GridItem(.adaptive(minimum: 240), spacing: 16)]) {
    ForEach(tarjetas) { Tarjeta($0) }           // tantas columnas como quepan
}

.sheet(isPresented: $editando) {
    FormularioNombre()
        .presentationDetents([.medium])          // pide lo que necesita
}
