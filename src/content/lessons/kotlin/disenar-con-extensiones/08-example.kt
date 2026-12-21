@JvmInline
value class Telefono private constructor(val e164: String) {
    companion object {
        fun de(bruto: String): Telefono? =
            bruto.filter { it.isDigit() || it == '+' }
                .takeIf { it.length in 8..15 }
                ?.let { Telefono(it) }
    }
    val prefijoPais: String get() = e164.takeWhile { it != ' ' }
    fun enmascarado(): String = e164.dropLast(4) + "****"
}
