data class Punto(val x: Double, val y: Double)

fun distancia(ax: Double, ay: Double, bx: Double, by: Double): Double {
    val a = Punto(ax, ay)      // candidato a desaparecer por completo
    val b = Punto(bx, by)
    val dx = a.x - b.x
    val dy = a.y - b.y
    return kotlin.math.sqrt(dx * dx + dy * dy)
}
