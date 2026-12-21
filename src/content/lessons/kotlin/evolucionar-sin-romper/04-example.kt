@Deprecated(
    message = "El tiempo limite se configura ahora en Opciones",
    replaceWith = ReplaceWith(
        "conectar(host, Opciones(tiempoLimite))",
        "com.ejemplo.red.Opciones"
    ),
    level = DeprecationLevel.WARNING
)
public fun conectar(host: String, tiempoLimite: Int): Conexion =
    conectar(host, Opciones(tiempoLimite))

public fun conectar(host: String, opciones: Opciones): Conexion { /* ... */ }
