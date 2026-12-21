import MediaPlayer

func publicarAhoraSuena(titulo: String, duracion: TimeInterval,
                        posicion: TimeInterval, ritmo: Float) {
    MPNowPlayingInfoCenter.default().nowPlayingInfo = [
        MPMediaItemPropertyTitle: titulo,
        MPMediaItemPropertyPlaybackDuration: duracion,
        MPNowPlayingInfoPropertyElapsedPlaybackTime: posicion,
        MPNowPlayingInfoPropertyPlaybackRate: ritmo
    ]
}

func aceptarMandos(_ reproductor: AVPlayer) {
    let centro = MPRemoteCommandCenter.shared()
    centro.playCommand.addTarget { _ in reproductor.play();  return .success }
    centro.pauseCommand.addTarget { _ in reproductor.pause(); return .success }
    centro.skipForwardCommand.preferredIntervals = [30]
    centro.skipForwardCommand.addTarget { _ in
        reproductor.seek(to: reproductor.currentTime() + CMTime(seconds: 30, preferredTimescale: 600))
        return .success
    }
    centro.nextTrackCommand.isEnabled = false   // desactiva lo que no soportas
}
