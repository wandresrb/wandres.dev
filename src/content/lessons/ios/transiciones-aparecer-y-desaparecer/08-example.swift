struct Persiana: Transition {
    var eje: Axis = .horizontal

    func body(content: Content, phase: TransitionPhase) -> some View {
        content
            .opacity(phase.isIdentity ? 1 : 0)
            .blur(radius: phase.isIdentity ? 0 : 8)
            .rotation3DEffect(
                .degrees(phase.isIdentity ? 0 : 75),
                axis: eje == .horizontal ? (x: 0, y: 1, z: 0) : (x: 1, y: 0, z: 0),
                perspective: 0.5
            )
            .scaleEffect(phase.isIdentity ? 1 : 0.9)
    }
}

// Uso
Tarjeta()
    .transition(Persiana(eje: .vertical))
