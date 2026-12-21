composable<Detalle>(
    deepLinks = listOf(navDeepLink { uriPattern = "app://tienda/producto/{id}" }),
) { entrada -> PantallaDetalle(entrada) }
