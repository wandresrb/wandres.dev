struct Sector: Shape, Animatable {
    var fin: Angle

    var animatableData: Double {
        get { fin.degrees }
        set { fin = .degrees(newValue) }
    }

    func path(in r: CGRect) -> Path {
        var p = Path()
        let centro = CGPoint(x: r.midX, y: r.midY)
        p.move(to: centro)
        p.addArc(center: centro, radius: r.width / 2,
                 startAngle: .degrees(-90),
                 endAngle: fin - .degrees(90),
                 clockwise: false)
        return p
    }
}
