// IMPURA: lee el reloj, genera aleatoriedad y escribe fuera
fun reducir(state: TareasState, intent: TareasIntent): TareasState {
    val nueva = Tarea(id = UUID.randomUUID().toString(), creada = System.now())
    contadorGlobal++
    return state.copy(tareas = state.tareas + nueva)
}
