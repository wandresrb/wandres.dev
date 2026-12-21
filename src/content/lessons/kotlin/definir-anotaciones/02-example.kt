enum class Nivel { BAJO, MEDIO, ALTO }

annotation class Auditada(
    val motivo: String,
    val nivel: Nivel = Nivel.MEDIO,
    val etiquetas: Array<String> = [],
    val formato: KClass<out Formateador> = FormateadorPorDefecto::class,
)
