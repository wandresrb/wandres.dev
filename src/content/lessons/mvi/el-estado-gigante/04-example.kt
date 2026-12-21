sealed interface PerfilState {
    data object Cargando : PerfilState
    data class Fallo(val motivo: MotivoError) : PerfilState
    data class Listo(
        val cabecera: Cabecera,
        val muro: Muro,
    ) : PerfilState
}
