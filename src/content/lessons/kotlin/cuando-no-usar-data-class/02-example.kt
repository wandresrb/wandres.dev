// MAL: Usuario es una entidad, no un valor
data class Usuario(val id: Long, val email: String)

val antes = Usuario(1, "a@ejemplo.test")
val despues = antes.copy(email = "b@ejemplo.test")
println(antes == despues)  // false, y sin embargo es el mismo usuario
