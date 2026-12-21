enum EstadoEnvio: Equatable {
    case inactivo
    case enviando
    case fallo(String)
    case completado
}

@State private var estado: EstadoEnvio = .inactivo

private func enviar() async {
    guard estado != .enviando else { return }
    estado = .enviando
    do {
        try await servicio.crearCuenta(formulario)
        estado = .completado
    } catch let error as ErrorServidor {
        aplicar(error)
        estado = .fallo(error.mensajeGeneral)
    } catch {
        estado = .fallo("No hemos podido conectar. Inténtalo de nuevo.")
    }
}
