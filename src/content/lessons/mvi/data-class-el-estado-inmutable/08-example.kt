val v0 = TareasState()
val v1 = v0.copy(borrador = "leer a Bachelard")
val v2 = v1.copy(tareas = v1.tareas + Tarea("leer a Bachelard"), borrador = "")

// v0 y v1 siguen intactos: cada version es un instante permanente
