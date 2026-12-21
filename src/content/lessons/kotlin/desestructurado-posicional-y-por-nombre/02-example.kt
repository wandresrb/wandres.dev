data class Usuario(val nombre: String, val email: String)

val (a, b) = usuario
// se traduce literalmente a
val a = usuario.component1()
val b = usuario.component2()
