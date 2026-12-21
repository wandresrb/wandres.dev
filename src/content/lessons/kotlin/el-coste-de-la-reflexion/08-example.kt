class Punto(val x: Int, val y: Int) {
    fun distanciaAlOrigen(): Double = kotlin.math.hypot(x.toDouble(), y.toDouble())
}

val p = Punto(3, 4)

// Directa: el destino se conoce en compilacion
val a = p.distanciaAlOrigen()

// Reflexiva: busqueda, comprobacion, empaquetado, envoltura
val m = Punto::class.memberFunctions.first { it.name == "distanciaAlOrigen" }
val b = m.call(p)
