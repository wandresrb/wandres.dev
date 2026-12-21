final class Contador {
    private var timer: Timer?

    func arrancar() {
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            guard let self else { return }        // sin esto, inmortal
            self.tic()
        }
    }
    deinit { timer?.invalidate() }                // ahora si se ejecuta
}
