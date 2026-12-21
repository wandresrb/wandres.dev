val fuentes = DefaultMediaSourceFactory(contexto)
    .setDataSourceFactory(
        DefaultDataSource.Factory(contexto, fabricaHttpConCabeceras),
    )

val reproductorAjustado = ExoPlayer.Builder(contexto)
    .setMediaSourceFactory(fuentes)
    .setLoadControl(cargador)
    .setTrackSelector(selector)
    .build()
