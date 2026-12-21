data class DetalleUiState(
    val articulo: Articulo? = null,
    val avisos: List<Aviso> = emptyList(),   // se muestran y se confirman
)

fun avisoMostrado(id: AvisoId) = _estado.update { actual ->
    actual.copy(avisos = actual.avisos.filterNot { it.id == id })
}
