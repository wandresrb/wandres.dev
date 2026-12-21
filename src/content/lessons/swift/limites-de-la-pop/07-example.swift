final class Sesion {
    private(set) var token: String?
    private var observadores: [() -> Void] = []

    func renovar(_ nuevo: String) {
        token = nuevo
        observadores.forEach { $0() }
    }

    deinit { /* cerrar recursos */ }
}
