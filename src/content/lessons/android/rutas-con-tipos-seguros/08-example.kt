NavHost(navController, startDestination = Catalogo) {
    composable<Catalogo> {
        PantallaCatalogo(alPulsar = { id -> navController.navigate(Detalle(id)) })
    }
    composable<Detalle> { entrada ->
        val args: Detalle = entrada.toRoute()
        PantallaDetalle(productoId = args.productoId, origen = args.origen)
    }
}
