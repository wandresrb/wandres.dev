// Version 1.4: se anuncia
@Deprecated("Usa Opciones", ReplaceWith("conectar(host, Opciones(tiempoLimite))"))
public fun conectar(host: String, tiempoLimite: Int): Conexion = TODO()

// Version 1.6: deja de poder escribirse, sigue enlazando
@Deprecated("Usa Opciones", level = DeprecationLevel.ERROR)
public fun conectar(host: String, tiempoLimite: Int): Conexion = TODO()

// Version 1.8: desaparece de la vista, permanece en el artefacto
@Deprecated("Usa Opciones", level = DeprecationLevel.HIDDEN)
public fun conectar(host: String, tiempoLimite: Int): Conexion = TODO()
