let escena: [any Figura] = [Circulo(radio: 1), Rect(l: 2), Circulo(radio: 5)]
let total = escena.reduce(0) { $0 + $1.area }
