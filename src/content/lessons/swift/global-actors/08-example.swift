@ActorDatos
protocol AlmacenPersistente {
    var pendientes: Int { get }
    func guardar(_ f: Fila) throws
    func purgar() throws
}

// La conformidad hereda el aislamiento: no hace falta repetir el atributo
final class AlmacenSQLite: AlmacenPersistente {
    private var conexion: OpaquePointer?
    var pendientes: Int { /* ... */ 0 }
    func guardar(_ f: Fila) throws { /* ... */ }
    func purgar() throws { /* ... */ }
}
