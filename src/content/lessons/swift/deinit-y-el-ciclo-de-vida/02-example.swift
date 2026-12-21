final class Conexion {
    private let descriptor: Int32
    private var observador: NSObjectProtocol?

    init(descriptor: Int32) { self.descriptor = descriptor }

    deinit {
        if let observador { NotificationCenter.default.removeObserver(observador) }
        close(descriptor)          // las propiedades siguen vivas aqui
    }
}
