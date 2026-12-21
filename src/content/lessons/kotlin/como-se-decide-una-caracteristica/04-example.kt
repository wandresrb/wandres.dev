// Adhesion explicita: el uso queda marcado en el codigo, no escondido.
@OptIn(ExperimentalStdlibApi::class)
fun analizar(datos: ByteArray): String = datos.toHexString()

// Marcar una API propia como experimental: mismo mecanismo, tu propio marcador.
@RequiresOptIn(message = "API interna en evaluacion", level = RequiresOptIn.Level.ERROR)
annotation class ApiEnEvaluacion
