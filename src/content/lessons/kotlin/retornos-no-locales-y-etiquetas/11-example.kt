// Recibe la lambda pero no puede permitir retorno no local
fun ejecutar(bloque: () -> Unit) = bloque()

// Recibe la lambda y la copia en el punto de llamada
inline fun ejecutarEnLinea(bloque: () -> Unit) = bloque()

fun demostracion() {
    ejecutar { /* return aqui no compila */ }
    ejecutarEnLinea { return }   // valido: abandona demostracion
}
