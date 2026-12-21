if mostrando {
    Text("¡Sorpresa!")
        .transition(.scale.combined(with: .opacity))
}
// …dispara con:
withAnimation { mostrando.toggle() }
