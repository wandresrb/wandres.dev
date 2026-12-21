actor Perfil {
    private var nombre = "sin nombre"
    private var visitas = 0

    func actualizar(desde url: URL) async throws {
        let anterior = nombre            // copia local: sobrevive a todo
        visitas += 1                     // atomico hasta aqui
        let nuevo = try await descargarNombre(url)   // FIN DEL TURNO
        // Al reanudar: `anterior` vale lo mismo, `visitas` puede haber cambiado,
        // `nombre` puede haber sido reescrito por otra tarea.
        nombre = nuevo
        registrar(cambio: anterior, a: nuevo)
    }
}
