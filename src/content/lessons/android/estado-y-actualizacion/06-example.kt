class ConfigActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val widgetId = intent.getIntExtra(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID,
        )
        setResult(RESULT_CANCELED)
        setContent {
            SelectorDeCiudad { ciudad ->
                lifecycleScope.launch {
                    val id = GlanceAppWidgetManager(this@ConfigActivity)
                        .getGlanceIdBy(widgetId)
                    updateAppWidgetState(this@ConfigActivity, id) {
                        it[Claves.ciudad] = ciudad
                    }
                    TiempoWidget().update(this@ConfigActivity, id)
                    setResult(RESULT_OK, Intent().putExtra(
                        AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId))
                    finish()
                }
            }
        }
    }
}
