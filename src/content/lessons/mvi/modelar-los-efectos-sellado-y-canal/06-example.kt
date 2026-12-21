private fun manejar(efecto: CarritoEfecto): Unit = when (efecto) {
    is CarritoEfecto.IrAlPago -> nav.navigate("pago/${efecto.carritoId}")
    is CarritoEfecto.AvisarStockAgotado -> snackbar.mostrar(efecto.producto)
    CarritoEfecto.ConfirmarBorrado -> haptica.golpeCorto()
    CarritoEfecto.PedirFocoEnCupon -> foco.pedirFoco()
}
