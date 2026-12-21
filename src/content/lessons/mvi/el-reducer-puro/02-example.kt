fun reducir(estado: CarritoState, intent: CarritoIntent): CarritoState =
    when (intent) {
        is CarritoIntent.CantidadCambiada ->
            estado.copy(lineas = estado.lineas.conUnidades(intent.linea, intent.unidades))
        is CarritoIntent.CuponEscrito ->
            estado.copy(cupon = intent.texto, errorCupon = null)
        CarritoIntent.ReintentoPulsado ->
            estado.copy(cargando = true, error = null)
        CarritoIntent.PantallaMostrada ->
            estado.copy(cargando = true)
        else -> estado
    }
