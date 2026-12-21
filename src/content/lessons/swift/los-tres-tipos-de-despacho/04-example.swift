// Estatico: el compilador ve el cuerpo, lo inserta, y el bucle se vuelve aritmetica pura
func areaTotal(_ xs: [Circulo]) -> Double {
    xs.reduce(0) { $0 + $1.area }
}

// Por tabla: el cuerpo es opaco en cada iteracion
func areaTotal(_ xs: [any Figura]) -> Double {
    xs.reduce(0) { $0 + $1.area }
}
