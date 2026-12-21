data class Punto(val x: Int, val y: Int) {
    var etiqueta: String = "sin etiqueta"
}

val a = Punto(1, 2).apply { etiqueta = "origen" }
val b = Punto(1, 2)

println(a == b)         // true: etiqueta no participa en equals
println(a.toString())   // Punto(x=1, y=2): etiqueta no aparece
println(a.copy().etiqueta) // sin etiqueta: copy pierde el estado del cuerpo
