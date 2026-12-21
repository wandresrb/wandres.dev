class CompletarAccion : ActionCallback {

    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters,
    ) {
        val id = parameters[ClaveId.id] ?: return
        repositorio.marcarCompletada(id)
        updateAppWidgetState(context, glanceId) { prefs ->
            prefs[Claves.pendientes] = repositorio.contarPendientes()
        }
        TareasWidget().update(context, glanceId)
    }
}
