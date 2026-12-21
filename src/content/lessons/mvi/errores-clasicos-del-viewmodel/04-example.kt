// El estado nombra el mensaje; la vista lo traduce con su configuracion actual
sealed interface TextoUI {
    data class Recurso(val id: Int, val args: List<Any> = emptyList()) : TextoUI
    data class Plano(val valor: String) : TextoUI
}
