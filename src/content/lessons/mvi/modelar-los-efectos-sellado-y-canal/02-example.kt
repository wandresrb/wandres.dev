sealed interface CarritoEfecto {
    data class IrAlPago(val carritoId: String) : CarritoEfecto
    data class AvisarStockAgotado(val producto: String) : CarritoEfecto
    data object ConfirmarBorrado : CarritoEfecto
    data object PedirFocoEnCupon : CarritoEfecto
}
