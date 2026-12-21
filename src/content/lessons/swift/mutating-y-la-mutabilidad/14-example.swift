protocol Reiniciable {
    mutating func reiniciar()
}

struct Sesion: Reiniciable {
    var pasos = 0
    mutating func reiniciar() { pasos = 0 }
}

final class Cache: Reiniciable {
    var datos: [String] = []
    func reiniciar() { datos = [] }      // sin mutating: la clase no lo precisa
}
