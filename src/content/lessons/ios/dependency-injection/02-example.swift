@Observable
class Feed {
    private let servicio = ServicioReal()   // MAL: dependencia rígida
    func cargar() async { /* usa servicio */ }
}
