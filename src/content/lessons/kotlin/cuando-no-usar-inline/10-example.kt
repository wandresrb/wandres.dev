inline fun cuadrado(x: Int) = x * x        // advertencia: no aporta nada

inline fun <reified T> comoOSiNo(v: Any?): T? = v as? T   // legitimo: hay reified

@Suppress("NOTHING_TO_INLINE")
inline operator fun Punto.plus(otro: Punto) = Punto(x + otro.x, y + otro.y)
