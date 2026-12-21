fun buscar(termino: String) = intent {
    reduce { state.copy(cargando = true, termino = termino) }
    val resultados = repo.buscar(termino)
    reduce { state.copy(cargando = false, items = resultados) }
    if (resultados.isEmpty()) postSideEffect(BusquedaEffect.SinResultados)
}
