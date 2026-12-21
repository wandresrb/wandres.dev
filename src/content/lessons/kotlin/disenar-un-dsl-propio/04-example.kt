// Alternativa sin DSL: legible, inmutable, sin builder
data class Servidor(
    val host: String = "0.0.0.0",
    val puerto: Int = 8080,
    val hilos: Int = 4,
    val tls: Boolean = false,
)

val s = Servidor(puerto = 9090, tls = true)

// Version con DSL: solo gana si hay anidamiento real
val t = servidor {
    puerto = 9090
    tls { certificado = "server.pem" }
    rutas { get("/salud") }
}
