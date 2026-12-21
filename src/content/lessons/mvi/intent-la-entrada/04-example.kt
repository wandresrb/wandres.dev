fun onIntent(intent: TareasIntent) {
    when (intent) {
        is TareasIntent.TextoCambiado  -> _state.update { it.copy(borrador = intent.texto) }
        TareasIntent.AnadirPulsado     -> anadirTarea()
        is TareasIntent.TareaAlternada -> alternar(intent.id)
        is TareasIntent.TareaBorrada   -> borrar(intent.id)
        TareasIntent.ReintentarPulsado -> cargar()
        // sin rama else: si anades un intent y olvidas su caso, no compila
    }
}
