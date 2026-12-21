// Caro: una sola expresion con literales, operadores e interpolacion
Text("Total: \(base * (1 + iva) - descuento) EUR")

// Barato: el calculo sale del bloque con tipo explicito
let total: Double = base * (1 + iva) - descuento
Text("Total: \(total) EUR")
