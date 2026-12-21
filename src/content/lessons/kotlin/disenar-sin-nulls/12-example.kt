@JvmInline
value class Email private constructor(val valor: String) {
    companion object {
        fun deOrNull(bruto: String): Email? =
            bruto.trim().takeIf { it.contains("@") }?.let(::Email)
    }
}

fun registrar(email: Email) { /* aqui ya no hay nada que validar */ }
