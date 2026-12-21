// Aceptable: una sola lambda
fun cargar(id: Id, alTerminar: (Datos) -> Unit)

// Frágil: dos lambdas, el orden y los nombres empiezan a pesar
fun cargar(id: Id, alTerminar: (Datos) -> Unit, alFallar: (Throwable) -> Unit)

// Mejor: un solo resultado que ya distingue los casos
suspend fun cargar(id: Id): Result<Datos>
