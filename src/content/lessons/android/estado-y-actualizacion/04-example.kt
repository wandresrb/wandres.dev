suspend fun refrescar(context: Context, id: GlanceId, grados: Int) {
    updateAppWidgetState(context, id) { prefs ->
        prefs[Claves.grados] = grados
    }
    TiempoWidget().update(context, id)
}
