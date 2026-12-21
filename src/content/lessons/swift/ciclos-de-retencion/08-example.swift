final class Reloj {
    private var temporizador: Timer?

    func arrancar() {
        temporizador = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            self?.tick()
        }
    }
    private func tick() { }
    deinit { temporizador?.invalidate() }   // sin esto, el ciclo lo cierra el runloop
}
