fun main() {
    val inicio = System.nanoTime()
    val r = calculo()                      // se ejecuta interpretado casi entero
    println(System.nanoTime() - inicio)    // cifra sin significado
    println(r)
}
