class Circulo(radio: Double) {              // parametro, no propiedad
    val area = Math.PI * radio * radio      // legal: la inicializacion aun corre
    // fun radioActual() = radio            // error: radio ya no existe aqui
}
