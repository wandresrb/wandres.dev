.sheet(isPresented: $mostrando) {
    Filtros()
        .presentationDetents([.height(220), .medium, .large])
        .presentationDragIndicator(.visible)
        .presentationBackgroundInteraction(.enabled(upThrough: .medium))
}
