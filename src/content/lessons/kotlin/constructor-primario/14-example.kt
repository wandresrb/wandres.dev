class Peticion(
    val url: String,
    val metodo: String = "GET",
    val reintentos: Int = 3,
)

Peticion("https://ejemplo.dev")
Peticion("https://ejemplo.dev", reintentos = 0)
