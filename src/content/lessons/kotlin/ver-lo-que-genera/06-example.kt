// Caso y control para entender que hace exactamente inline.
fun normal(f: () -> Int): Int = f()
inline fun insertada(f: () -> Int): Int = f()

fun usar(): Int = normal { 1 } + insertada { 2 }
