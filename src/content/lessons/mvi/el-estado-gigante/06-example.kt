// El encadenamiento se paga una vez por seccion, no una vez por reductor
private inline fun PerfilState.Listo.conFiltros(
    bloque: Filtros.() -> Filtros,
): PerfilState.Listo = copy(filtros = filtros.bloque())
