class Punto(val x: Int, val y: Int) {

    constructor(par: Pair<Int, Int>) : this(par.first, par.second)

    constructor(escalar: Int) : this(escalar, escalar) {
        // este cuerpo corre DESPUES de los init del primario
        require(escalar != 0) { "el punto diagonal cero no se admite" }
    }
}
