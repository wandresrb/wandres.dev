struct Galeria: View {
    @Namespace private var ns
    @State private var expandida = false

    var body: some View {
        ZStack {
            if expandida {
                Detalle()
                    .matchedGeometryEffect(id: "tarjeta", in: ns)
            } else {
                Miniatura()
                    .matchedGeometryEffect(id: "tarjeta", in: ns)
            }
        }
        .onTapGesture { withAnimation(.snappy) { expandida.toggle() } }
    }
}
