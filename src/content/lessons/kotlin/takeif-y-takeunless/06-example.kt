fun procesar(bruto: String): Informe =
    bruto.trim()
        .takeIf { it.isNotBlank() }
        ?.also { log.debug("entrada aceptada de {} caracteres", it.length) }
        ?.let { analizar(it) }
        ?: Informe.vacio()
