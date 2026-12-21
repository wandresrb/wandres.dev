// Inerte: comparable, serializable, registrable.
data class LineaDeslizada(val linea: String) : CarritoIntent

// Contaminado: la logica viaja dentro y ya nada de lo anterior es cierto.
data class LineaDeslizada(val alConfirmar: () -> Unit) : CarritoIntent
