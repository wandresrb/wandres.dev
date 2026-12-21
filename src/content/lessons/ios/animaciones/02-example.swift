struct Caja: View {
    @State private var grande = false

    var body: some View {
        VStack {
            RoundedRectangle(cornerRadius: 20)
                .frame(width: grande ? 200 : 100, height: 100)
                .foregroundStyle(.blue)

            Button("Cambiar") {
                withAnimation(.spring) {   // .spring, .easeInOut, .bouncy…
                    grande.toggle()
                }
            }
        }
    }
}
