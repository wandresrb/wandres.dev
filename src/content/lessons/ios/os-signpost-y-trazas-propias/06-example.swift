enum Operacion: String {
    case arranqueFrio = "ArranqueFrio"
    case cargaDelFeed = "CargaDelFeed"
    case sincronizacion = "Sincronizacion"
}

extension OSSignposter {
    func medir<T>(_ op: Operacion, _ cuerpo: () throws -> T) rethrows -> T {
        let id = makeSignpostID()
        let estado = beginInterval(op.rawValue, id: id)
        defer { endInterval(op.rawValue, estado) }
        return try cuerpo()
    }
}
