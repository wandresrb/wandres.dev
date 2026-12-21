// Sin variable intermedia y sin condicional anidado
val etiqueta = state.avatar?.let { "Foto de ${it.autor}" } ?: "Sin foto"
