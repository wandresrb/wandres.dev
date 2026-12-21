@JvmInline
value class Correo private constructor(val valor: String) {
    companion object {
        private val PATRON = Regex("""^[^@\s]+@[^@\s]+\.[a-z]{2,}$""")

        fun crear(bruto: String): Correo? {
            val limpio = bruto.trim().lowercase()
            return if (PATRON.matches(limpio)) Correo(limpio) else null
        }

        fun exigir(bruto: String): Correo =
            crear(bruto) ?: throw IllegalArgumentException("correo invalido")
    }
}
