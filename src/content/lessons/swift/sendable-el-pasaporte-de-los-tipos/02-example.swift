struct Punto: Sendable {          // trivial: dos valores copiados
    let x: Double
    let y: Double
}

final class Configuracion: Sendable {   // el compilador lo verifica
    let clave: String                   // final, sin estado mutable,
    let intentos: Int                   // y todo campo es Sendable
}
