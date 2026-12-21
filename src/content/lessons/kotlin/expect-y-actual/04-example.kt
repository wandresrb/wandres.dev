// commonMain
expect fun aleatorioSeguro(bytes: Int): ByteArray

// appleMain: una sola realización para toda la familia de Apple
actual fun aleatorioSeguro(bytes: Int): ByteArray { /* SecRandomCopyBytes */ TODO() }
