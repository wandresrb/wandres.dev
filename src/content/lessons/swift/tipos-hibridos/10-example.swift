final class Fuente {                    // inmutable: compartirla es inofensivo
    let nombre: String
    let tamano: Double
    init(nombre: String, tamano: Double) { self.nombre = nombre; self.tamano = tamano }
}

struct Estilo { var color: Int; var fuente: Fuente }   // sigue siendo un valor
