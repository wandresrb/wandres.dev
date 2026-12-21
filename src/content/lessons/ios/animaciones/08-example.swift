Image(systemName: "heart.fill")
    .foregroundStyle(.red)
    .phaseAnimator([1.0, 1.3, 1.0]) { vista, escala in
        vista.scaleEffect(escala)
    }
