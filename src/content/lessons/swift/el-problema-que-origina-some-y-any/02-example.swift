protocol Dibujable {
    func dibujar() -> String
}

struct Circulo: Dibujable { func dibujar() -> String { "circulo" } }
struct Cuadrado: Dibujable { func dibujar() -> String { "cuadrado" } }

// Vida 1: restriccion. T es UN tipo concreto, elegido en cada llamada.
func pintarEstatico<T: Dibujable>(_ figura: T) -> String { figura.dibujar() }

// Vida 2: tipo. Una caja capaz de contener CUALQUIER conformante.
let galeria: [any Dibujable] = [Circulo(), Cuadrado()]
