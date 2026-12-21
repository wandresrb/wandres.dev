// Sin la anotacion, la firma JVM usaria un comodin y Java tendria
// que trabajar con una lista de comodin en lugar de una lista concreta
fun consumir(items: List<@JvmSuppressWildcards Numero>) { }
