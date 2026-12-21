fun buscar(consulta: String) = intent {
    // 1. Puro: el estado refleja que hay trabajo en curso.
    reduce { reducir(state, BusquedaIntent.ConsultaEnviada(consulta)) }

    // 2. Impuro: el borde habla con el mundo y atrapa el fallo.
    val respuesta = runCatching { repo.buscar(consulta) }
        .fold(onSuccess = Respuesta::Ok, onFailure = { Respuesta.Fallo(mapear(it)) })

    // 3. Puro: el resultado vuelve al ciclo como un intent mas.
    reduce { reducir(state, BusquedaIntent.RespuestaRecibida(respuesta)) }
}
