SharedTransitionLayout {
    NavHost(navController, startDestination = Ruta.Lista) {
        composable<Ruta.Lista> {
            PantallaLista(
                ambitoCompartido = this@SharedTransitionLayout,
                ambitoVisibilidad = this,
                onAbrir = { navController.navigate(Ruta.Detalle(it)) },
            )
        }
        composable<Ruta.Detalle> { entrada ->
            PantallaDetalle(
                ambitoCompartido = this@SharedTransitionLayout,
                ambitoVisibilidad = this,
                id = entrada.toRoute<Ruta.Detalle>().id,
            )
        }
    }
}
