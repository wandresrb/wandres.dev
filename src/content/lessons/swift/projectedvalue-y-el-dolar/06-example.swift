struct Formulario: View {
    @State private var texto = ""

    var body: some View {
        VStack {
            TextField("Nombre", text: $texto)
            Text("Has escrito: \(texto)")
        }
    }
}
