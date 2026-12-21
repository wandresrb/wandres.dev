suspend fun cambiarTamano(nuevo: Int) {
    context.ajustesProto.updateData { actual ->
        actual.toBuilder()
            .setTamanoFuente(nuevo.coerceIn(12, 28))   // la invariante vive aqui
            .build()
    }
}
