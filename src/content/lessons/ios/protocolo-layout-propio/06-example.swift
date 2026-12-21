extension FlujoHorizontal {
    func sizeThatFits(proposal: ProposedViewSize,
                      subviews: Subviews,
                      cache: inout ()) -> CGSize {
        let ancho = proposal.replacingUnspecifiedDimensions().width
        let filas = repartir(ancho: ancho, subviews: subviews)
        let separaciones = espaciado * CGFloat(max(filas.count - 1, 0))
        let alto = filas.reduce(0) { $0 + $1.alto } + separaciones
        return CGSize(width: ancho, height: alto)
    }

    func placeSubviews(in bounds: CGRect,
                       proposal: ProposedViewSize,
                       subviews: Subviews,
                       cache: inout ()) {
        var y = bounds.minY
        for fila in repartir(ancho: bounds.width, subviews: subviews) {
            var x = bounds.minX
            for indice in fila.elementos {
                let medida = subviews[indice].sizeThatFits(.unspecified)
                subviews[indice].place(at: CGPoint(x: x, y: y),
                                       anchor: .topLeading,
                                       proposal: ProposedViewSize(medida))
                x += medida.width + espaciado
            }
            y += fila.alto + espaciado
        }
    }
}
