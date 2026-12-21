import android.os.Build

// SDK_INT sigue devolviendo 36 en una entrega menor de Android 16.
// SDK_INT_FULL distingue 36.0 de 36.1.
fun soportaNovedadesDeLaMenor(): Boolean =
    Build.VERSION.SDK_INT_FULL >= Build.VERSION_CODES_FULL.BAKLAVA_1
