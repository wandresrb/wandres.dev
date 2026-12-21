class ComplicacionDePasos : SuspendingComplicationDataSourceService() {
    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationData =
        RangedValueComplicationData.Builder(
            value = pasosDeHoy().toFloat(),
            min = 0f,
            max = objetivoDiario().toFloat(),
            contentDescription = PlainComplicationText.Builder("Pasos de hoy").build(),
        ).setText(PlainComplicationText.Builder("$pasos").build()).build()
}
