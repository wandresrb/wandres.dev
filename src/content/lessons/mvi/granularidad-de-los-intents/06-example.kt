// Olor: la vista tuvo que decidir y ademas reenvia lo que ya esta en el estado.
data class GuardarPulsado(val texto: String, val esBorrador: Boolean) : PerfilIntent

// Corregido: dos hechos, sin carga redundante.
data object GuardadoPulsado : PerfilIntent
data object BorradorPulsado : PerfilIntent
