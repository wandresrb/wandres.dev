// Mal: el estado ya decidio la apariencia
data class MalState(val colorSaldo: String, val saldoFormateado: String, val visibilidad: Int)

// Bien: el estado describe hechos y la vista decide como pintarlos
data class BienState(val saldo: Long, val enNumerosRojos: Boolean, val cargando: Boolean)
