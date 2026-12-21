struct Contador: View {
    @State private var n = 0

    var body: some View {
        Button("Pulsado \(n) veces") { n += 1 }
    }
}
