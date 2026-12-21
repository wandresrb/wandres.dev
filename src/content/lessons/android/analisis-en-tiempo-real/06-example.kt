val transformacion = visor.outputTransform ?: return
val puente = CoordinateTransform(
    OutputTransform(matrizDeAnalisis, tamanoDeAnalisis),
    transformacion,
)

val destino = RectF(recuadroDetectado)
puente.mapRect(destino)
dibujar(destino)
