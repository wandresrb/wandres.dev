data class Punto(val x: Int, val y: Int)

val a = Punto(1, 2)
val b = Punto(1, 2)

println(a == b)   // true: mismo contenido
println(a === b)  // false: distintos objetos
