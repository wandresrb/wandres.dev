data class PerfilState(
    val cargando: Boolean = true,
    val nombre: String = "",
    val insignias: List<Insignia> = emptyList(),
    val error: MensajeError? = null,
)
