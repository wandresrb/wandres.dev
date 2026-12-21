@Target(AnnotationTarget.PROPERTY)
@Retention(AnnotationRetention.RUNTIME)
annotation class Columna(val nombre: String)

class Pedido(@property:Columna("id_pedido") val id: Long)

val col = Pedido::class.memberProperties
    .first { it.name == "id" }
    .findAnnotation<Columna>()

println(col?.nombre)   // id_pedido
