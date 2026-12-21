suspend fun fundirOrdenado(a: ReceiveChannel<Dato>, b: ReceiveChannel<Dato>) {
    var vivos = 2
    while (vivos > 0) select<Unit> {
        a.onReceiveCatching { r -> r.getOrNull()?.let(::emitir) ?: vivos-- }
        b.onReceiveCatching { r -> r.getOrNull()?.let(::emitir) ?: vivos-- }
    }
}
