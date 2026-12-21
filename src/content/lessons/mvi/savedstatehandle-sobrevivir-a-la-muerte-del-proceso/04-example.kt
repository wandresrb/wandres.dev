override val container = container<BusquedaState, BusquedaEfecto>(
    initialState = BusquedaState(
        categoriaId = handle["categoriaId"] ?: "",
        consulta = handle["consulta"] ?: "",
        // resultados, cargando y error arrancan vacíos y se recalculan
    ),
) {
    cargarResultados()
}
