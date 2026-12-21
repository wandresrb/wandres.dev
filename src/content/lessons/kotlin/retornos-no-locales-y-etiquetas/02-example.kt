fun contieneNegativo(numeros: List<Int>): Boolean {
    numeros.forEach { n ->
        if (n < 0) return true      // abandona contieneNegativo, no forEach
    }
    return false
}
