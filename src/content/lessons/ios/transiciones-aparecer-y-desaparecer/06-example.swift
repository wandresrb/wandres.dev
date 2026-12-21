extension AnyTransition {
    static var aviso: AnyTransition {
        .asymmetric(
            insertion: .move(edge: .bottom)
                .combined(with: .opacity)
                .animation(.spring(duration: 0.45, bounce: 0.25)),
            removal: .opacity
                .animation(.easeOut(duration: 0.15))
        )
    }
}
