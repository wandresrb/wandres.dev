protocol Reproductor {
    var duracion: Double { get }
    func reproducir()
}

extension Reproductor {
    func reproducir() {
        print("reproduciendo \(duracion) segundos")
    }
    var esLargo: Bool { duracion > 600 }
}

struct Podcast: Reproductor {
    let duracion: Double
    // no implementa reproducir: hereda el cuerpo de la extension
}
