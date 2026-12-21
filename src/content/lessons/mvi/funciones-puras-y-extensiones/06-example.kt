// Un test de reducer no necesita mocks, corrutinas ni esperas
val siguiente = TareasState(borrador = "leer").reducir(TareasIntent.Anadir(id = "1"))
assertEquals(TareasState(tareas = listOf(Tarea("1", "leer"))), siguiente)
