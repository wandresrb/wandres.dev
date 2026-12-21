// 1. Constructor publico: maxima transparencia, minima libertad futura
class Punto(val x: Int, val y: Int)

// 2. Fabrica con nombre en el companion: libertad total, sitio de llamada explicito
class Color private constructor(val rgb: Int) {
    companion object {
        fun deHex(s: String): Color? = s.removePrefix("#").toIntOrNull(16)?.let(::Color)
    }
}

// 3. Funcion de nivel superior con nombre de tipo: aspecto de constructor sin companion
fun Temporizador(ms: Long): Temporizador = TemporizadorReal(ms)
