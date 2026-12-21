val longitud: Int = texto?.let { it.trim().length } ?: 0

// Encadenar varias etapas que pueden desaparecer
val ciudad: String? = usuario
    ?.direccionPrincipal
    ?.let { normalizar(it) }
    ?.takeIf { it.isNotBlank() }
