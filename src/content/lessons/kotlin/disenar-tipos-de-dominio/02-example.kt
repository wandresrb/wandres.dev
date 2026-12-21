@JvmInline
value class IdCuenta(val valor: Long) {
    override fun toString(): String = "cuenta#" + valor
}

@JvmInline
value class IdPedido(val valor: Long)

@JvmInline
value class Referencia(val valor: Uuid)   // sobre el tipo UUID de la biblioteca
