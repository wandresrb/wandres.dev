val accion = when (evento) {
    is Pulsacion if evento.repetida -> "doble"
    is Pulsacion -> "simple"
    else -> "ninguna"
}
