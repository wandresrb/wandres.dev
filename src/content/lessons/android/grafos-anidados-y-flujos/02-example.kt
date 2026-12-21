@Serializable object FlujoCompra
@Serializable object Carrito
@Serializable object Envio
@Serializable object Pago
@Serializable object Confirmacion

NavHost(navController, startDestination = Catalogo) {
    composable<Catalogo> { PantallaCatalogo() }

    navigation<FlujoCompra>(startDestination = Carrito) {
        composable<Carrito> { PantallaCarrito() }
        composable<Envio> { PantallaEnvio() }
        composable<Pago> { PantallaPago() }
        composable<Confirmacion> { PantallaConfirmacion() }
    }
}
