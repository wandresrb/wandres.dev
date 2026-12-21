val elemento = MediaItem.Builder()
    .setUri(direccionDelAudio)
    .setMediaMetadata(
        MediaMetadata.Builder()
            .setTitle("Episodio 42")
            .setArtist("Mi Pódcast")
            .setArtworkUri(direccionDeLaCaratula)
            .build(),
    )
    .build()
