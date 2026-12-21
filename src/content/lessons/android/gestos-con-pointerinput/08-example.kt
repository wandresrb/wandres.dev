val desplazamiento = remember { Animatable(0f) }
val rastreador = remember { VelocityTracker() }
val alcance = rememberCoroutineScope()
val decaimiento = rememberSplineBasedDecay<Float>()

Modifier.pointerInput(Unit) {
    detectHorizontalDragGestures(
        onDragStart = { alcance.launch { desplazamiento.stop() } },
        onHorizontalDrag = { cambio, delta ->
            rastreador.addPosition(cambio.uptimeMillis, cambio.position)
            alcance.launch { desplazamiento.snapTo(desplazamiento.value + delta) }
        },
        onDragEnd = {
            val velocidad = rastreador.calculateVelocity().x
            rastreador.resetTracking()
            alcance.launch {
                val destino = decaimiento.calculateTargetValue(desplazamiento.value, velocidad)
                if (abs(destino) > anchoUmbral) {
                    desplazamiento.animateDecay(velocidad, decaimiento)
                    alDescartar()
                } else {
                    desplazamiento.animateTo(0f, spring(), initialVelocity = velocidad)
                }
            }
        },
    )
}
