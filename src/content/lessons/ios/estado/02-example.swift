struct Contador: View {
    @State private var cuenta = 0

    var body: some View {
        VStack {
            Text("Cuenta: \(cuenta)")
            Button("Sumar") { cuenta += 1 }
        }
    }
}
