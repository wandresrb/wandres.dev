peticiones
    .map { descargar(it) }
    .catch { causa ->
        registrar(causa)
        emit(Respuesta.Vacia)     // valor de repuesto, legitimo aqui
    }
    .collect { mostrar(it) }
