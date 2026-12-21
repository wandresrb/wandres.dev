protocol Figura { var area: Double { get } }
struct Circulo: Figura { let r: Double; var area: Double { 3.14159 * r * r } }

func sumarCaja(_ xs: [any Figura]) -> Double {
    xs.reduce(0) { $0 + $1.area }
}

func sumarGen<F: Figura>(_ xs: [F]) -> Double {
    xs.reduce(0) { $0 + $1.area }
}
