// La lista se reconstruye entera; el resto del estado se comparte
val v3 = v2.copy(
    tareas = v2.tareas.map { if (it.id == id) it.copy(hecha = true) else it }
)
