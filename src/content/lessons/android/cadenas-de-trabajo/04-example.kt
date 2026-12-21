val ramaLocal = wm.beginWith(exportarBaseDeDatos)
val ramaRemota = wm.beginWith(descargarPlantilla)

WorkContinuation.combine(listOf(ramaLocal, ramaRemota))
    .then(generarInforme)
    .enqueue()
