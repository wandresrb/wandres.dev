enum Pedido {
    case pendiente
    case enviado(dias: Int)
    case entregado
}

func mensaje(_ p: Pedido) -> String {
    switch p {
    case .enviado(let dias) where dias > 7:
        return "retraso grave"
    case .enviado(let dias) where dias > 3:
        return "va con demora de \(dias) dias"
    case .enviado:
        return "en camino"
    case .pendiente, .entregado:
        return "sin novedad"
    }
}
