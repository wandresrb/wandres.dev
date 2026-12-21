let intervalo = CMTime(seconds: 0.5, preferredTimescale: 600)
let testigo = reproductor.addPeriodicTimeObserver(forInterval: intervalo, queue: .main) { tiempo in
    posicion = tiempo.seconds
}
// obligatorio antes de soltar el reproductor
reproductor.removeTimeObserver(testigo)
