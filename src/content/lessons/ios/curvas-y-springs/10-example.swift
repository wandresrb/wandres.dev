.linear(duration: 1).repeatForever(autoreverses: false)   // giro continuo
.easeOut(duration: 0.2)                                   // fundido de salida
.timingCurve(0.2, 0, 0, 1, duration: 0.35)                // bézier a medida
