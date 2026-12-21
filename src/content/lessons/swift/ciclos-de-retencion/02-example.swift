final class Persona {
    let nombre: String
    var piso: Piso?            // fuerte
    init(nombre: String) { self.nombre = nombre }
    deinit { print("adios \(nombre)") }
}

final class Piso {
    let numero: Int
    var inquilino: Persona?    // fuerte: aqui se cierra el ciclo
    init(numero: Int) { self.numero = numero }
    deinit { print("adios piso \(numero)") }
}

do {
    let ana = Persona(nombre: "Ana")
    let atico = Piso(numero: 7)
    ana.piso = atico
    atico.inquilino = ana
}   // no se imprime nada: ambos conteos quedan en 1
