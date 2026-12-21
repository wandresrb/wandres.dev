// Cara: literales libres, operadores sobrecargados y mezcla de tipos
let valor = (a + b) * 2 + c / 3.0 - (d ?? 0) + Double(e) * 1.5

// Barata: cada paso fija tipos y cierra el subproblema
let base: Double = Double(a + b) * 2
let ajuste: Double = Double(c) / 3.0
let extra: Double = Double(d ?? 0) + Double(e) * 1.5
let valor: Double = base + ajuste + extra
