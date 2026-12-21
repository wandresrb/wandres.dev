@State private var visible = false

var body: some View {
    VStack {
        if visible {
            Aviso()
                .transition(.move(edge: .top).combined(with: .opacity))
        }
        Button("Alternar") {
            withAnimation(.snappy) { visible.toggle() }   // sin esto, salta
        }
    }
}
