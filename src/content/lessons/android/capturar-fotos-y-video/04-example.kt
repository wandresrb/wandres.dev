val fabrica = visor.meteringPointFactory
val punto = fabrica.createPoint(x, y)

val accion = FocusMeteringAction.Builder(punto, FocusMeteringAction.FLAG_AF)
    .addPoint(punto, FocusMeteringAction.FLAG_AE)
    .setAutoCancelDuration(4, TimeUnit.SECONDS)
    .build()

val futuro = camara.cameraControl.startFocusAndMetering(accion)
