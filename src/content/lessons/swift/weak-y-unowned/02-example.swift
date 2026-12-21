final class Cliente {
    let nombre: String
    var tarjeta: Tarjeta?              // fuerte: el cliente posee su tarjeta
    init(nombre: String) { self.nombre = nombre }
}

final class Tarjeta {
    let numero: UInt64
    unowned let titular: Cliente       // no opcional: no hay tarjeta sin titular
    init(numero: UInt64, titular: Cliente) {
        self.numero = numero
        self.titular = titular
    }
}
