import AVFAudio

func configurarSesion() throws {
    let sesion = AVAudioSession.sharedInstance()
    try sesion.setCategory(.playback, mode: .moviePlayback)
    try sesion.setActive(true)
}
