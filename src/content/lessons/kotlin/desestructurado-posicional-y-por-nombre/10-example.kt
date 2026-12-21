data class Usuario(val nombre: String, val email: String)

val usuario = Usuario("alicia", "alicia@ejemplo.test")
val (email, nombre) = usuario

println(email)   // alicia
println(nombre)  // alicia@ejemplo.test
