data class Sesion(val id: String, var activa: Boolean)

val s = Sesion("abc", activa = false)
val conjunto = hashSetOf(s)
s.activa = true
println(conjunto.contains(s))  // false: el objeto sigue dentro, pero perdido
println(conjunto.first() === s) // true: ahi esta, en el cubo equivocado
