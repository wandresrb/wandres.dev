// Aridad alta sin anidar: una sola etapa de disparo.
val estado: Flow<Estado> = combine(
    listOf(filtro, orden, pagina, sesion)
) { valores -> construirEstado(valores) }

// Concurrencia declarada: como máximo cuatro flujos internos a la vez.
val enriquecidos: Flow<Detalle> = ids.flatMapMerge(concurrency = 4) { cargar(it) }
