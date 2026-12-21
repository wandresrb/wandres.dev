NavHost(navController, startDestination = "inicio") {

    composable(route = "inicio") { Inicio(navController) }

    composable(
        route = "articulo/{id}",
        arguments = listOf(navArgument("id") { type = NavType.StringType }),
        deepLinks = listOf(
            navDeepLink { uriPattern = "miapp://articulo/{id}" },
            navDeepLink { uriPattern = "https://ejemplo.com/articulo/{id}" },
        ),
    ) { entrada ->
        val id = entrada.arguments?.getString("id")
        ArticuloPantalla(id = id)
    }
}
