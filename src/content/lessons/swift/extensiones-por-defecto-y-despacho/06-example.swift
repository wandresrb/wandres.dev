protocol Celda {
    var altura: Double { get }
}

extension Celda {
    var altura: Double { 44 }
    var accesible: Bool { false }        // solo extension: trampa
}

struct CeldaTitulo: Celda {
    var altura: Double { 88 }
    var accesible: Bool { true }
}

func configurar(_ celdas: [any Celda]) {
    for c in celdas {
        print(c.altura, c.accesible)     // 88.0 false
    }
}
