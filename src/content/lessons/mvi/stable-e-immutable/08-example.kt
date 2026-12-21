// MENTIRA: la lista puede mutar por detras y nadie avisa.
@Immutable
data class CarritoState(val lineas: List<Linea>)

// Verdad demostrable: el tipo prohibe la mutacion.
data class CarritoState(val lineas: ImmutableList<Linea>)
