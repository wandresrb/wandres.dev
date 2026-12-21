enum EstadoDePerfil {
    case inactivo
    case cargando(id: Perfil.ID, intentos: Int, tarea: Task<Perfil, Error>)
    case listo(perfil: Perfil, recibidoEn: Date)
    case fallo(id: Perfil.ID, error: Error, intentos: Int)
}
