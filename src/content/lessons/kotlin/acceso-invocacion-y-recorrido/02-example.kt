class Tablero(private val ancho: Int, private val alto: Int) {
    private val celdas = CharArray(ancho * alto) { ' ' }

    operator fun get(x: Int, y: Int): Char = celdas[y * ancho + x]
    operator fun set(x: Int, y: Int, valor: Char) { celdas[y * ancho + x] = valor }
}

val t = Tablero(8, 8)
t[3, 4] = 'R'          // t.set(3, 4, 'R')
val pieza = t[3, 4]    // t.get(3, 4)
