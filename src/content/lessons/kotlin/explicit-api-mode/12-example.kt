// Antes: tres auxiliares sueltas en el paquete, publicas por omision
fun codificar(valor: String) = /* ... */ valor
fun decodificar(valor: String) = /* ... */ valor
fun validar(valor: String) = valor.isNotBlank()

// Despues: una superficie de un solo simbolo y tres detalles encapsulados
public object Codec {
    public fun codificar(valor: String): String = valor
    public fun decodificar(valor: String): String = valor
    internal fun validar(valor: String): Boolean = valor.isNotBlank()
}
