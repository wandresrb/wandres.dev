fun TareasState.reducir(intent: TareasIntent): TareasState = when (intent) {
    is TareasIntent.TextoCambiado ->
        copy(borrador = intent.texto)

    is TareasIntent.Anadir ->
        if (borrador.isBlank()) this
        else copy(borrador = "", tareas = tareas + Tarea(intent.id, borrador))

    is TareasIntent.TareaMarcada ->
        copy(tareas = tareas.map { if (it.id == intent.id) it.alternar() else it })
}
