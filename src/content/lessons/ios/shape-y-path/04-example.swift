Path { p in
    p.move(to: CGPoint(x: 0, y: 100))
    p.addLine(to: CGPoint(x: 60, y: 20))
    p.addQuadCurve(to: CGPoint(x: 140, y: 20),
                   control: CGPoint(x: 100, y: -40))
    p.addCurve(to: CGPoint(x: 200, y: 100),
               control1: CGPoint(x: 180, y: 20),
               control2: CGPoint(x: 200, y: 60))
    p.addArc(center: CGPoint(x: 100, y: 100), radius: 40,
             startAngle: .degrees(0), endAngle: .degrees(180),
             clockwise: false)
    p.closeSubpath()
}
