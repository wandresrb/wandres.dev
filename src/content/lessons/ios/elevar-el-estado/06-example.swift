struct FilaProducto: View {
    let producto: Producto
    @State private var expandida = false     // nadie mas necesita saberlo

    var body: some View {
        VStack(alignment: .leading) {
            Text(producto.nombre)
                .onTapGesture { expandida.toggle() }
            if expandida { DetalleProducto(producto: producto) }
        }
    }
}
