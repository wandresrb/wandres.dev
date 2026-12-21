// Una sola puerta de salida: aqui se filtra, se enriquece y se decide
struct Analitica {
    func registrar(_ evento: EventoDeProducto) {
        guard consentimiento.analiticaPermitida else { return }
        let propiedades = evento.propiedades
            .merging(contextoComun) { propia, _ in propia }
        cliente.enviar(nombre: evento.nombre, propiedades: propiedades)
    }
}
