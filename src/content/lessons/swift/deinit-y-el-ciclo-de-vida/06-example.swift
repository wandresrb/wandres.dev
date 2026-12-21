final class Suscripcion {
    private let cancelar: () -> Void
    private var activa = true

    init(cancelar: @escaping () -> Void) { self.cancelar = cancelar }

    func detener() {              // idempotente: puede llamarse antes de morir
        guard activa else { return }
        activa = false
        cancelar()
    }

    deinit { detener() }          // el destructor solo repite lo mismo
}
