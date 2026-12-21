data class Aviso(val motivo: Motivo, val id: Long)

// En el reducer
CarritoIntent.AvisoVisto ->
    if (estado.aviso?.id == intent.id) estado.copy(aviso = null) else estado
