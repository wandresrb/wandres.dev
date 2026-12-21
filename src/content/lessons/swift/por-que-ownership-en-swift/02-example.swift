final class Nodo { var carga: [UInt8] = [] }

func procesar(_ lista: [Nodo]) -> Int {
    var total = 0
    for n in lista {          // leer un elemento produce un valor con propiedad
        total += n.carga.count
    }
    return total
}
