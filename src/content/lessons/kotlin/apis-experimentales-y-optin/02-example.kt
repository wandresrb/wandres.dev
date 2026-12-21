@RequiresOptIn(
    message = "La API de lotes aun puede cambiar de firma sin previo aviso.",
    level = RequiresOptIn.Level.ERROR
)
@Retention(AnnotationRetention.BINARY)
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION, AnnotationTarget.PROPERTY)
public annotation class RedExperimental

@RedExperimental
public fun conectarPorLotes(hosts: List<String>): List<Conexion> = TODO()
