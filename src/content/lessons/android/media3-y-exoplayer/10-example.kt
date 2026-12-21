val sesion = MediaSession.Builder(contexto, reproductor)
    .setCallback(object : MediaSession.Callback {
        override fun onConnect(
            sesion: MediaSession,
            controlador: MediaSession.ControllerInfo,
        ): MediaSession.ConnectionResult = aceptarSegunOrigen(controlador)
    })
    .build()
