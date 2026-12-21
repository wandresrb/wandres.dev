struct Salto {
    var altura = 0.0
    var escalaY = 1.0
    var giro = Angle.zero
}

Image(systemName: "figure.jumprope")
    .font(.system(size: 64))
    .keyframeAnimator(initialValue: Salto(), trigger: salta) { vista, v in
        vista
            .scaleEffect(x: 2 - v.escalaY, y: v.escalaY, anchor: .bottom)
            .rotationEffect(v.giro)
            .offset(y: -v.altura)
    } keyframes: { _ in
        KeyframeTrack(\.altura) {
            SpringKeyframe(120, duration: 0.30, spring: .bouncy)
            SpringKeyframe(0,   duration: 0.45, spring: .bouncy)
        }
        KeyframeTrack(\.escalaY) {
            LinearKeyframe(0.75, duration: 0.10)
            CubicKeyframe(1.20,  duration: 0.25)
            CubicKeyframe(1.00,  duration: 0.40)
        }
        KeyframeTrack(\.giro) {
            LinearKeyframe(.zero,          duration: 0.12)
            CubicKeyframe(.degrees(-18),   duration: 0.30)
            CubicKeyframe(.zero,           duration: 0.33)
        }
    }
