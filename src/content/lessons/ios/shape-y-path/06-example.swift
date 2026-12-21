struct Sector: Shape {
    var inicio: Double        // en grados
    var fin: Double

    var animatableData: AnimatablePair<Double, Double> {
        get { AnimatablePair(inicio, fin) }
        set { inicio = newValue.first; fin = newValue.second }
    }

    func path(in rect: CGRect) -> Path {
        let radio = min(rect.width, rect.height) / 2
        var p = Path()
        p.move(to: CGPoint(x: rect.midX, y: rect.midY))
        p.addArc(center: CGPoint(x: rect.midX, y: rect.midY),
                 radius: radio,
                 startAngle: .degrees(inicio - 90),
                 endAngle: .degrees(fin - 90),
                 clockwise: false)
        p.closeSubpath()
        return p
    }
}
