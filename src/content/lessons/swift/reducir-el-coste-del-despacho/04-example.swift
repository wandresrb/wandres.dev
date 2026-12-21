// Borra el tipo: contenedor, tabla de testigos y ninguna especializacion
func dibujar(_ f: any Figura) { f.trazar() }

// Conserva el tipo: candidato a especializacion y a insercion en linea
func dibujar<F: Figura>(_ f: F) { f.trazar() }

// Equivalente en el punto de retorno, sin revelar cual
func figuraPorDefecto() -> some Figura { Circulo(radio: 1) }
