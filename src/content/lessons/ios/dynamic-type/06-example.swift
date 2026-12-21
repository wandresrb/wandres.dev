@ScaledMetric(relativeTo: .body) private var iconoLado: CGFloat = 24
@ScaledMetric(relativeTo: .body) private var separacion: CGFloat = 8

HStack(spacing: separacion) {
    Image(systemName: "bell")
        .frame(width: iconoLado, height: iconoLado)
    Text("Notificaciones")
}
