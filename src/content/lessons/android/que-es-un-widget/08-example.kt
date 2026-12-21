class MiProveedor : AppWidgetProvider() {

    override fun onEnabled(context: Context) { /* primera instancia colocada */ }

    override fun onUpdate(context: Context, m: AppWidgetManager, ids: IntArray) { }

    override fun onAppWidgetOptionsChanged(
        context: Context,
        m: AppWidgetManager,
        id: Int,
        opciones: Bundle,
    ) { /* el usuario redimensiono esta instancia */ }

    override fun onDeleted(context: Context, ids: IntArray) { /* limpia su estado */ }

    override fun onDisabled(context: Context) { /* ya no queda ninguna */ }
}
