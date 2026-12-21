// Lo que escribimos
suspend fun cargarUsuario(id: String): Usuario

// Lo que el compilador genera, escrito en notacion Kotlin aproximada
fun cargarUsuario(id: String, cont: Continuation<Usuario>): Any?
