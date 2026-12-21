// Lo que escribes
suspend fun cargar(id: String): Perfil

// Lo que el compilador genera, en esencia
fun cargar(id: String, cont: Continuation<Perfil>): Any?
