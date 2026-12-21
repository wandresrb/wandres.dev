// Sintoma: la navegacion como campo del estado
data class LoginState(
    val cargando: Boolean = false,
    val error: String? = null,
    val irAInicio: Boolean = false,
)

// En la interfaz, el disparo condicional
if (estado.irAInicio) {
    nav.navigate(Inicio)
}
