@JvmInline
value class IdCuenta(val valor: Long)

fun cargar(id: IdCuenta): String = "cuenta " + id.valor

fun main() {
    val id = IdCuenta(42L)
    println(cargar(id))
}
