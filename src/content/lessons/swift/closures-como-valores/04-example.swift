func mover(hacia destino: Punto, en segundos: Double) { }

// Las etiquetas desaparecen al tomar la funcion como valor
let animacion: (Punto, Double) -> Void = mover
animacion(Punto.origen, 0.3)
