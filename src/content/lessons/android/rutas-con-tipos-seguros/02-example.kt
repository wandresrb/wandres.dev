// El patron y su construccion viven separados y nada los relaciona.
composable("detalle/{productoId}?origen={origen}") { entrada ->
    val id = entrada.arguments?.getString("productoId")   // puede ser nulo
    PantallaDetalle(id!!)                                  // y aqui se paga
}

navController.navigate("detalle/${producto.id}?origen=catalogo")
