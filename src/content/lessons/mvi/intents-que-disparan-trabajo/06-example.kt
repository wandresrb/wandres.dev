BusquedaIntent.RespuestaRecibida ->
    if (intent.consulta != estado.consulta) estado          // llegada tardia: se ignora
    else estado.copy(fase = Fase.Inactiva, resultados = intent.resultados)
