grabacion = videoCapture.output
    .prepareRecording(contexto, opcionesDeSalida)
    .apply { if (tienePermisoDeAudio) withAudioEnabled() }
    .start(ContextCompat.getMainExecutor(contexto)) { evento ->
        when (evento) {
            is VideoRecordEvent.Start -> marcarGrabando()
            is VideoRecordEvent.Status -> actualizarDuracion(evento.recordingStats)
            is VideoRecordEvent.Finalize -> finalizar(evento.hasError(), evento.outputResults)
        }
    }
