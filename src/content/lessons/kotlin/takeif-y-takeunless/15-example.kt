// Compacta y opaca
val r = e?.trim()?.takeIf { it.isNotBlank() }?.let { p(it) }?.also { g(it) } ?: d()

// Explicita y depurable
val limpio = entrada?.trim()
val valido = limpio?.takeIf { it.isNotBlank() }
val resultado = if (valido == null) porDefecto() else procesar(valido).also(::guardar)
