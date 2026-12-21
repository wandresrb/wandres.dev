@DslMarker annotation class ConfigDsl

// El tipo receptor no es nuestro: se marca en el punto de uso
fun servidor(bloque: (@ConfigDsl ServidorAjeno).() -> Unit) { /* ... */ }
