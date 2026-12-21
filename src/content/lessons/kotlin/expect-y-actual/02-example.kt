// commonMain
expect fun ahoraEnMilisegundos(): Long

expect val separadorDeRutas: Char

// jvmMain
actual fun ahoraEnMilisegundos(): Long = System.currentTimeMillis()

actual val separadorDeRutas: Char = java.io.File.separatorChar
