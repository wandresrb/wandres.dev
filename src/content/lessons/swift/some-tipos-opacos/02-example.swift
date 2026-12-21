protocol Figura {
    var area: Double { get }
}

struct Rectangulo: Figura {
    let ancho: Double, alto: Double
    var area: Double { ancho * alto }
}

func figuraUnidad() -> some Figura {   // el compilador sabe: Rectangulo
    Rectangulo(ancho: 1, alto: 1)      // quien llama solo sabe: es una Figura
}
