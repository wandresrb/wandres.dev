class Usuario(val nombre: String, var edad: Int)

val u = Usuario("Ada", 36)
u.edad = 37          // hay setter porque se declaro var
// u.nombre = "otro" // error de compilacion: val no genera setter
