enum Respuesta {
    case exito([Item])
    case fallo(codigo: Int)
    case vacia
}

let texto = switch r {
case .exito(let datos):  "\(datos.count) elementos"
case .fallo(let codigo): "error \(codigo)"
case .vacia:             "sin datos"
}
