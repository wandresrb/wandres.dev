// La capa de envoltura: el unico sitio del proyecto que ve tipos de plataforma
private val bruto = Registro()

fun buscarClave(clave: String): String? = bruto.buscar(clave)

fun exigirClave(clave: String): String =
    bruto.buscar(clave) ?: error("clave ausente en el registro heredado: $clave")
