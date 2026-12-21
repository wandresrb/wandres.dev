@JvmInline
value class Identificador private constructor(private val v: String) {
    companion object {
        fun de(bruto: String): Identificador? =
            bruto.takeIf { it.length == 26 && it.all(Char::isLetterOrDigit) }
                ?.let(::Identificador)
    }

    override fun toString(): String = v
}
