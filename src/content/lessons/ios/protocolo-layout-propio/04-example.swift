struct FlujoHorizontal: Layout {
    var espaciado: CGFloat = 8

    struct Fila {
        var elementos: [Int] = []
        var alto: CGFloat = 0
    }

    func repartir(ancho: CGFloat, subviews: Subviews) -> [Fila] {
        var filas: [Fila] = []
        var actual = Fila()
        var x: CGFloat = 0

        for indice in subviews.indices {
            let medida = subviews[indice].sizeThatFits(.unspecified)
            if x + medida.width > ancho, !actual.elementos.isEmpty {
                filas.append(actual)
                actual = Fila()
                x = 0
            }
            actual.elementos.append(indice)
            actual.alto = max(actual.alto, medida.height)
            x += medida.width + espaciado
        }
        if !actual.elementos.isEmpty { filas.append(actual) }
        return filas
    }
}
