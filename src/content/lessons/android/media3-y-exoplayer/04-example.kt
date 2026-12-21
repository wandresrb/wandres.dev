val cargador = DefaultLoadControl.Builder()
    .setBufferDurationsMs(30_000, 90_000, 1_500, 3_000)
    .setPrioritizeTimeOverSizeThresholds(true)
    .build()

val selector = DefaultTrackSelector(contexto).apply {
    parameters = buildUponParameters()
        .setMaxVideoSizeSd()
        .setPreferredAudioLanguage("es")
        .build()
}
