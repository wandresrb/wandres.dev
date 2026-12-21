@Composable
fun AppRoot() {
    val navController = rememberNavController()

    NavHost(
        navController = navController,
        startDestination = "catalogo",
    ) {
        composable("catalogo") { PantallaCatalogo() }
        composable("ajustes") { PantallaAjustes() }
    }
}
