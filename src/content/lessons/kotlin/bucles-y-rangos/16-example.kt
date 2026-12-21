buscar@ for (fila in tablero) {
    for (celda in fila) {
        if (celda.esMina) break@buscar     // sale de los dos bucles
        if (celda.vacia) continue@buscar   // siguiente fila
    }
}
