final class CacheSegura: @unchecked Sendable {
    private let cerrojo = NSLock()
    private var almacen: [String: Data] = [:]

    func leer(_ clave: String) -> Data? {
        cerrojo.lock(); defer { cerrojo.unlock() }
        return almacen[clave]
    }

    func escribir(_ dato: Data, para clave: String) {
        cerrojo.lock(); defer { cerrojo.unlock() }
        almacen[clave] = dato
    }
}
