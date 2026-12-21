enum class Estado { PENDIENTE, ACTIVO, CERRADO }

fun transicion(desde: Estado): Estado = when (desde) {
    PENDIENTE -> ACTIVO      // sin calificar: el tipo esperado ya lo determina
    ACTIVO -> CERRADO
    CERRADO -> CERRADO
}

fun aplicar(e: Estado) { /* ... */ }

fun demo() {
    aplicar(ACTIVO)                  // argumento: el parametro fija el tipo
    val actual: Estado = PENDIENTE   // asignacion con tipo declarado
    if (actual == PENDIENTE) return  // comparacion contra un valor tipado
}
