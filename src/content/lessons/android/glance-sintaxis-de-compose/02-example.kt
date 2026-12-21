class ContadorWidget : GlanceAppWidget() {

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val pendientes = repositorio.contarPendientes()
        provideContent {
            GlanceTheme {
                Column(
                    modifier = GlanceModifier
                        .fillMaxSize()
                        .background(GlanceTheme.colors.widgetBackground)
                        .padding(12.dp),
                ) {
                    Text(text = "Pendientes", style = TextStyle(fontSize = 12.sp))
                    Text(text = pendientes.toString())
                }
            }
        }
    }
}

class ContadorReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ContadorWidget()
}
