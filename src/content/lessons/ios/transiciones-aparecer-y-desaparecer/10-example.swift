func body(content: Content, phase: TransitionPhase) -> some View {
    content
        .offset(x: phase.value * 60)   // entra por la izquierda, sale por la derecha
        .opacity(phase.isIdentity ? 1 : 0)
}
