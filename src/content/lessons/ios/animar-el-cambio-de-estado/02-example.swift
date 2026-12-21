struct Panel: View {
    @State private var expandido = false

    var body: some View {
        VStack(spacing: 24) {
            RoundedRectangle(cornerRadius: expandido ? 32 : 8)
                .fill(.tint)
                .frame(height: expandido ? 260 : 72)

            Button("Suave")    { withAnimation(.smooth) { expandido.toggle() } }
            Button("Elástico") { withAnimation(.bouncy) { expandido.toggle() } }
        }
        .padding()
    }
}
