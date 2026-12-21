val reproductor = ExoPlayer.Builder(contexto).build().apply {
    setMediaItems(listaDeElementos)
    prepare()
    playWhenReady = true
}

reproductor.addListener(object : Player.Listener {
    override fun onPlaybackStateChanged(estado: Int) = actualizarCarga(estado)
    override fun onIsPlayingChanged(sonando: Boolean) = actualizarBoton(sonando)
    override fun onPlayerError(error: PlaybackException) = tratarError(error)
})
