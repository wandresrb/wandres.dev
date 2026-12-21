@Repeatable
@Target(AnnotationTarget.PROPERTY)
@Retention(AnnotationRetention.RUNTIME)
annotation class Regla(val expresion: String, val mensaje: String)

class Cuenta(
    @Regla("no vacio", "el alias es obligatorio")
    @Regla("longitud minima 3", "el alias es demasiado corto")
    val alias: String,
)
