internal fun ArticuloDto.aEntidad() = ArticuloEntity(
    id = id,
    nombre = nombre.orEmpty(),                 // la opcionalidad muere aqui
    precioCentimos = precio_centimos ?: 0L,
)
