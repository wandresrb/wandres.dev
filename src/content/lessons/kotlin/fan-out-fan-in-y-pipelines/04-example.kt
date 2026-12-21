suspend fun procesarTodo(entradas: List<Tarea>): List<Resultado> = coroutineScope {
    val tareas = produce { entradas.forEach { send(it) } }
    val salidas = Channel<Resultado>(capacity = entradas.size)
    val obreros = List(8) { launch { for (t in tareas) salidas.send(calcular(t)) } }
    obreros.joinAll()
    salidas.close()
    salidas.toList()
}
