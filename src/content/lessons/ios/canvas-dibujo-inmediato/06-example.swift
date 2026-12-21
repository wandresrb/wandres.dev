Canvas { ctx, size in
    let simbolo = ctx.resolveSymbol(id: 1)!
    for punto in posiciones {
        ctx.draw(simbolo, at: punto)
    }
    let etiqueta = ctx.resolve(Text("N").font(.caption).bold())
    ctx.draw(etiqueta, at: CGPoint(x: size.width / 2, y: 12))
} symbols: {
    Image(systemName: "leaf.fill").foregroundStyle(.green).tag(1)
}
