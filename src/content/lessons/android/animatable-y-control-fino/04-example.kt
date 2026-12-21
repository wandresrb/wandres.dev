// Dos gestos compiten por el mismo valor: el ultimo gana, sin salto
val desplazamiento = remember { Animatable(0f) }
val alcance = rememberCoroutineScope()

Modifier.pointerInput(Unit) {
    detectHorizontalDragGestures(
        onDragStart = { alcance.launch { desplazamiento.stop() } },
        onHorizontalDrag = { _, delta ->
            alcance.launch { desplazamiento.snapTo(desplazamiento.value + delta) }
        },
        onDragEnd = {
            alcance.launch {
                desplazamiento.animateTo(0f, spring(), initialVelocity = desplazamiento.velocity)
            }
        },
    )
}
