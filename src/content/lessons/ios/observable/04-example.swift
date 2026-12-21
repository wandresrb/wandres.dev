struct TiendaView: View {
    @State private var carrito = CarritoModel()

    var body: some View {
        VStack {
            Text("Total: \(carrito.total, format: .currency(code: "EUR"))")
            Button("Añadir café") {
                carrito.añadir("Café", precio: 1.5)
            }
        }
    }
}
