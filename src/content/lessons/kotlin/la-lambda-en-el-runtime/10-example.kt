fun contarPares(numeros: List<Int>): Int {
    var contador = 0
    numeros.forEach { if (it % 2 == 0) contador++ }
    return contador     // la lambda escribio sobre la variable local
}
