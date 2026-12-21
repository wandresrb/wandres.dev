@Model final class CambioPendiente {
    var identidad: UUID = UUID()          // idempotencia: repetirlo no duplica nada
    var tipo: String = ""                 // crear, actualizar, borrar
    var objetivo: String = ""             // identificador estable del registro
    var carga: Data = Data()
    var creacion: Date = .now
    var intentos: Int = 0
    var proximoIntento: Date = .now       // gobernado por la espera exponencial
    init() {}
}

// El cambio de dominio y su intencion de subida se guardan juntos o no se guardan
func completar(_ tarea: Tarea) throws {
    tarea.completada = true
    contexto.insert(CambioPendiente(actualizando: tarea))
    try contexto.save()
}
