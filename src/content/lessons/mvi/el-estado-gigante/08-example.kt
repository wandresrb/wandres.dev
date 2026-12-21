// Un solo flujo, varios subestados: atomicidad y granularidad a la vez
private fun cambiarBusqueda(texto: String) = intent {
    reduce {
        val s = state as? PerfilState.Listo ?: return@reduce state
        s.copy(filtros = s.filtros.copy(texto = texto))
    }
}
