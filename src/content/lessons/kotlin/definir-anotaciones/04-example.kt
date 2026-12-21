annotation class Columna(val nombre: String, val nulable: Boolean = false)
annotation class Tabla(val nombre: String, val indices: Array<Columna> = [])

@Tabla(nombre = "pedido", indices = [Columna("cliente"), Columna("fecha", true)])
class Pedido
