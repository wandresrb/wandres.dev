data class LoginState(
    val cargando: Boolean = false,
    val avisoPendiente: Aviso? = null,
)

// La interfaz confirma el consumo con una intencion de vuelta
fun avisoMostrado(id: String) = intent {
    reduce {
        if (state.avisoPendiente?.id == id) state.copy(avisoPendiente = null)
        else state
    }
}
