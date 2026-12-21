Canvas { context, size in
    for i in 0..<50 {
        let x = Double.random(in: 0...size.width)
        let y = Double.random(in: 0...size.height)
        let punto = Path(ellipseIn: CGRect(x: x, y: y, width: 6, height: 6))
        context.fill(punto, with: .color(.blue))
    }
}
