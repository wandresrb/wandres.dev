inline fun <T, R> T.let(bloque: (T) -> R): R = bloque(this)
inline fun <T, R> T.run(bloque: T.() -> R): R = bloque()
inline fun <T> T.apply(bloque: T.() -> Unit): T { bloque(); return this }
inline fun <T, R> with(receptor: T, bloque: T.() -> R): R = receptor.bloque()
