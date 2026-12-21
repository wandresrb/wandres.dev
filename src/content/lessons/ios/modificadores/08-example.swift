struct Tarjeta: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding()
            .background(.thinMaterial)
            .clipShape(.rect(cornerRadius: 16))
    }
}

extension View {
    func estiloTarjeta() -> some View { modifier(Tarjeta()) }
}

// uso
Text("Contenido").estiloTarjeta()
