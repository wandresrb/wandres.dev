struct Tarjeta: View {
    var body: some View {
        VStack {
            Image(systemName: "swift").font(.largeTitle)
            Text("Swift").font(.title)
            Text("Aprendiendo SwiftUI").foregroundStyle(.secondary)
        }
    }
}
