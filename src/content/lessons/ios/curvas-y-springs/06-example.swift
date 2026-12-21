.gesture(
    DragGesture()
        .onChanged { g in desplazamiento = g.translation.height }
        .onEnded { g in
            let v = g.predictedEndTranslation.height - g.translation.height
            withAnimation(.interpolatingSpring(stiffness: 240, damping: 26,
                                               initialVelocity: v / 100)) {
                desplazamiento = abierto ? 0 : -320
            }
        }
)
