@MainActor @Observable
final class TiendaDePerfil {
    private(set) var estado: EstadoDePerfil = .inactivo

    func enviar(_ evento: Evento) {
        let anterior = estado
        let nuevo = siguiente(anterior, ante: evento)
        salir(de: anterior, hacia: nuevo)
        estado = nuevo
        entrar(en: nuevo)
    }
}
