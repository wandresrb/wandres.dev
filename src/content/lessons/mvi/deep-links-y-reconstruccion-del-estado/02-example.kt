composable<Detalle>(
    deepLinks = listOf(
        navDeepLink<Detalle>(basePath = "https://tienda.example.com/pedido"),
    ),
) { entrada ->
    val args = entrada.toRoute<Detalle>()
    DetalleRuta(pedidoId = args.pedidoId)
}
