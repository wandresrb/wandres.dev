// El unico archivo del proyecto que ve tipos de plataforma
private val bruto = RegistroHeredado()

fun buscarClave(clave: String): String? = bruto.buscar(clave)

fun exigirClave(clave: String): String =
    bruto.buscar(clave) ?: error("clave ausente en el registro: $clave")
