// Kotlin: la inmutabilidad es una disciplina que el compilador solo apoya en parte.
data class Config(val reintentos: Int, val destinos: List<String>)

val a = Config(3, listOf("uno"))
val b = a.copy(reintentos = 5)   // copia explicita, y la lista sigue compartida
