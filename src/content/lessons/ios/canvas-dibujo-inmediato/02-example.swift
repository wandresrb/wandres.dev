Canvas(opaque: true, colorMode: .extendedLinear, rendersAsynchronously: false) { ctx, size in
    for i in 0..<5_000 {
        let x = Double(i % 100) / 100 * size.width
        let y = Double(i / 100) / 50 * size.height
        let punto = Path(ellipseIn: CGRect(x: x, y: y, width: 3, height: 3))
        ctx.fill(punto, with: .color(.blue.opacity(0.6)))
    }
}
