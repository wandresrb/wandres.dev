@Serializable
data object Inicio

@Serializable
data class Detalle(val pedidoId: String, val resaltar: Boolean = false)

@Composable
fun AppNavegacion(nav: NavHostController = rememberNavController()) {
    NavHost(navController = nav, startDestination = Inicio) {
        composable<Inicio> {
            InicioRuta(alAbrirPedido = { id -> nav.navigate(Detalle(id)) })
        }
        composable<Detalle> { entrada ->
            val args = entrada.toRoute<Detalle>()
            DetalleRuta(pedidoId = args.pedidoId, alVolver = { nav.popBackStack() })
        }
    }
}
