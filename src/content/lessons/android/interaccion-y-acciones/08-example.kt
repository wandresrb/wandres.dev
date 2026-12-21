LazyColumn {
    items(tareas, itemId = { it.id }) { tarea ->
        Row(
            modifier = GlanceModifier.clickable(
                actionRunCallback<CompletarAccion>(
                    actionParametersOf(ClaveId.id to tarea.id),
                ),
            ),
        ) {
            CheckBox(checked = tarea.completada, onCheckedChange = null)
            Text(text = tarea.titulo)
        }
    }
}
