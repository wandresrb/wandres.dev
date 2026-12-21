import Synchronization

final class Contadores: Sendable {
    private let estado = Mutex<[String: Int]>([:])

    func incrementar(_ clave: String) {
        estado.withLock { $0[clave, default: 0] += 1 }   // sin suspension, atomico
    }
}
