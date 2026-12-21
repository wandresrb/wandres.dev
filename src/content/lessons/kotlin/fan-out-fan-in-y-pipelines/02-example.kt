fun CoroutineScope.trabajador(id: Int, tareas: ReceiveChannel<Tarea>) = launch {
    for (t in tareas) {                 // for, nunca consumeEach
        procesar(t)
    }
}

coroutineScope {
    val tareas = produce { repeat(1_000) { send(Tarea(it)) } }
    repeat(8) { trabajador(it, tareas) }
}
