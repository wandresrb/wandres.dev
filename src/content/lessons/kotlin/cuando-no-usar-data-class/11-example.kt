class Config private constructor(
    val host: String,
    val puerto: Int,
    val tls: Boolean,
) {
    class Builder(var host: String = "localhost") {
        var puerto: Int = 443
        var tls: Boolean = true
        fun build() = Config(host, puerto, tls)
    }
}

fun config(bloque: Config.Builder.() -> Unit): Config =
    Config.Builder().apply(bloque).build()

// Anadir una opcion nueva al Builder no cambia ninguna firma existente
val c = config { host = "api.ejemplo.test"; puerto = 8443 }
