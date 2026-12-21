Modifier.pointerInput(Unit) {
    awaitEachGesture {
        val primero = awaitFirstDown(requireUnconsumed = true)
        var arrastrando = false
        while (true) {
            val evento = awaitPointerEvent()
            val cambio = evento.changes.first { it.id == primero.id }
            if (cambio.changedToUp()) break
            if (!arrastrando && (cambio.position - primero.position).getDistance() > viewConfiguration.touchSlop) {
                arrastrando = true
            }
            if (arrastrando) {
                mover(cambio.positionChange())
                cambio.consume()
            }
        }
    }
}
