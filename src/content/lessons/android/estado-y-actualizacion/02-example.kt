object Claves {
    val ciudad = stringPreferencesKey("ciudad")
    val grados = intPreferencesKey("grados")
}

class TiempoWidget : GlanceAppWidget() {
    override val stateDefinition = PreferencesGlanceStateDefinition

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val prefs = currentState<Preferences>()
            val ciudad = prefs[Claves.ciudad] ?: "Sin configurar"
            Text(text = ciudad + " " + (prefs[Claves.grados] ?: 0) + " grados")
        }
    }
}
