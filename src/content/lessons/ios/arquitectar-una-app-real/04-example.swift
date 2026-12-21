// La operacion es un dato, no una llamada. Se persiste, se reintenta,
// se inspecciona y se prueba sin red.
enum OperacionPendiente: Codable, Sendable {
    case crear(Tarea)
    case actualizarTitulo(id: UUID, titulo: String, en: Date)
    case completar(id: UUID, por: UUID, en: Date)
    case borrar(id: UUID, en: Date)
}

protocol ColaDeSincronizacion: Sendable {
    func encolar(_ operacion: OperacionPendiente) async
    func drenar() async          // idempotente y cancelable
}
