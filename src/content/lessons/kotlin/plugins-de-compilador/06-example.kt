@Serializable
data class Punto(val x: Int, val y: Int)

// Ningun fichero declara esto y sin embargo compila,
// porque el plugin sintetizo el miembro dentro de la clase
val json = Json.encodeToString(Punto.serializer(), Punto(1, 2))
