@JvmInline
value class Euros(val centimos: Long)

fun cobrar(x: Euros) {}            // el parametro es un long primitivo
fun cobrar(x: Euros?) {}           // el parametro es un objeto Euros
val cartera: List<Euros> = listOf() // cada elemento es un objeto Euros
