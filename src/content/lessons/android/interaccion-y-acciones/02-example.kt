Column {
    Text(
        text = titulo,
        modifier = GlanceModifier.clickable(
            actionStartActivity<DetalleActivity>(
                actionParametersOf(ClaveId.id to tarea.id),
            ),
        ),
    )
    Button(
        text = "Completar",
        onClick = actionRunCallback<CompletarAccion>(
            actionParametersOf(ClaveId.id to tarea.id),
        ),
    )
}
