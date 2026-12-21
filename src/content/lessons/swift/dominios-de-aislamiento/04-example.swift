@globalActor
actor AlmacenGlobal {
    static let shared = AlmacenGlobal()
}

@AlmacenGlobal
final class IndiceDeBusqueda {   // toda la clase vive en ese dominio
    private var terminos: [String: Int] = [:]

    nonisolated let version = 3   // constante segura: fuera del dominio
}
