val entradaActual by navController.currentBackStackEntryAsState()
val rutaActual = entradaActual?.destination?.route

Scaffold(
    bottomBar = {
        if (rutaActual in rutasConBarra) BarraInferior(rutaActual)
    },
) { padding -> Contenido(padding) }
