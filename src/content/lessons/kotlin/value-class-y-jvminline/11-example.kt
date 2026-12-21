@JvmInline
value class Correo(val texto: String) {

    init {
        require("@" in texto) { "correo invalido" }
    }

    val dominio: String get() = texto.substringAfter('@')   // calculada: sin campo

    fun enmascarar(): String = texto.first() + "***@" + dominio

    companion object {
        fun deConfianza(t: String): Correo? = if ("@" in t) Correo(t) else null
    }
}
