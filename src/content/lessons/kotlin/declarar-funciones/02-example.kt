// Cuerpo de bloque: el tipo de retorno es obligatorio.
fun area(base: Double, altura: Double): Double {
    return base * altura / 2.0
}

// Cuerpo de expresion: el tipo se deduce de la expresion.
fun area2(base: Double, altura: Double) = base * altura / 2.0
