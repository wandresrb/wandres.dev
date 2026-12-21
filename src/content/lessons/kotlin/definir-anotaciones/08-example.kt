@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class Generar

@Target(AnnotationTarget.EXPRESSION)
@Retention(AnnotationRetention.SOURCE)   // obligatorio para expresiones
annotation class NoOptimizar
