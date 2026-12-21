override fun onConnect(
    sesion: MediaSession,
    controlador: MediaSession.ControllerInfo,
): MediaSession.ConnectionResult {
    val ordenes = MediaSession.ConnectionResult.DEFAULT_SESSION_COMMANDS
        .buildUpon()
        .add(SessionCommand(ORDEN_SALTAR_ADELANTE, Bundle.EMPTY))
        .build()

    return MediaSession.ConnectionResult.AcceptedResultBuilder(sesion)
        .setAvailableSessionCommands(ordenes)
        .build()
}
