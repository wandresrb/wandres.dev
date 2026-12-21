Canvas { ctx, size in
    var capa = ctx                       // copia de valor: lo que cambie no escapa
    capa.translateBy(x: size.width / 2, y: size.height / 2)
    capa.rotate(by: .degrees(30))
    capa.addFilter(.shadow(color: .black.opacity(0.3), radius: 4, y: 2))
    capa.stroke(aguja, with: .color(.mint), lineWidth: 2)

    ctx.fill(esfera, with: .radialGradient(paleta,
                                           center: .init(x: size.width / 2,
                                                         y: size.height / 2),
                                           startRadius: 0, endRadius: 80))
}
