// Por defecto
func procesar(_ figura: some Figura) -> Double { figura.area }
func construir() -> some Figura { Circulo(radio: 1) }

// Excepcion justificada
var escena: [any Figura] = []      // tipos mezclados: no hay alternativa
