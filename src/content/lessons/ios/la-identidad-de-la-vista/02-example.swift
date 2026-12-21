struct Contador: View {
    @State private var n = 0                 // vive en la identidad, no en la struct

    var body: some View {
        Button("Pulsado \(n) veces") { n += 1 }
    }
}
