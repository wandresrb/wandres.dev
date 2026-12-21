class MiProveedor : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        manager: AppWidgetManager,
        ids: IntArray,
    ) {
        val vistas = RemoteViews(context.packageName, R.layout.widget_contador)
        vistas.setTextViewText(R.id.titulo, "Pendientes")
        vistas.setTextViewText(R.id.valor, contarPendientes(context).toString())
        ids.forEach { id -> manager.updateAppWidget(id, vistas) }
    }
}
