enum Evento {
    case cargar(id: Perfil.ID)
    case llego(Perfil)
    case rompio(Error)
    case reintentar
}

func siguiente(_ estado: EstadoDePerfil, ante evento: Evento) -> EstadoDePerfil {
    switch (estado, evento) {
    case let (.inactivo, .cargar(id)):
        return .cargando(id: id, intentos: 1, tarea: cargaDe(id))
    case let (.cargando, .llego(perfil)):
        return .listo(perfil: perfil, recibidoEn: .now)
    case let (.cargando(id, intentos, _), .rompio(error)):
        return .fallo(id: id, error: error, intentos: intentos)
    case let (.fallo(id, _, intentos), .reintentar) where intentos < 3:
        return .cargando(id: id, intentos: intentos + 1, tarea: cargaDe(id))
    default:
        return estado
    }
}
