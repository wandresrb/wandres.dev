// Advertencia del compilador: no hay lambdas que eliminar
inline fun sumar(a: Int, b: Int): Int = a + b

// Legitimo aunque no tenga lambdas: el motivo es reified, no el rendimiento
inline fun <reified T> comoOSiNo(valor: Any?): T? = valor as? T
