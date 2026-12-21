// Cada transformacion, con nombre de dominio y firma de estado a estado
private fun TareasState.conBorrador(texto: String): TareasState =
    copy(borrador = texto)

private fun TareasState.conTareaAnadida(id: String): TareasState =
    if (borrador.isBlank()) this
    else copy(borrador = "", tareas = tareas + Tarea(id, borrador))

fun TareasState.reducir(intent: TareasIntent): TareasState = when (intent) {
    is TareasIntent.TextoCambiado -> conBorrador(intent.texto)
    is TareasIntent.Anadir        -> conTareaAnadida(intent.id)
    is TareasIntent.TareaMarcada  -> conTareaAlternada(intent.id)
}
