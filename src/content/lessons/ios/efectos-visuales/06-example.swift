tarjeta
    .compositingGroup()                       // una silueta, no una por hijo
    .shadow(color: .black.opacity(0.25), radius: 12, y: 6)

Circle()
    .fill(.orange.shadow(.inner(radius: 6, y: 3)))   // sombra dentro del relleno
