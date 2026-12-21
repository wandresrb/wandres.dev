class ServicioDeReproduccion : MediaSessionService() {

    private lateinit var sesion: MediaSession

    override fun onCreate() {
        super.onCreate()
        val reproductor = ExoPlayer.Builder(this)
            .setAudioAttributes(AudioAttributes.DEFAULT, true)
            .setHandleAudioBecomingNoisy(true)
            .build()
        sesion = MediaSession.Builder(this, reproductor).build()
    }

    override fun onGetSession(info: MediaSession.ControllerInfo) = sesion

    override fun onDestroy() {
        sesion.player.release()
        sesion.release()
        super.onDestroy()
    }
}
