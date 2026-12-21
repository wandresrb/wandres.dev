// Un bucle sobre cajas paga por elemento: llamada indirecta y posible ARC
var total = 0.0
for f in escena { total += f.area }     // escena es [any Figura]

// El equivalente opaco o generico se especializa y puede insertarse en linea
func sumar<F: Figura>(_ xs: [F]) -> Double { xs.reduce(0) { $0 + $1.area } }
