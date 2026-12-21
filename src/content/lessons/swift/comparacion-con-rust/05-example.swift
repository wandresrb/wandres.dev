struct Contexto: ~Copyable {
    private let crudo: OpaquePointer
    init?(config: Int32) {
        guard let p = crear(config) else { return nil }
        crudo = p
    }
    deinit { destruir(crudo) }
}
