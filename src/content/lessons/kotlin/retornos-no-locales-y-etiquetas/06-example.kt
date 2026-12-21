fun buscarPar(matriz: List<List<Int>>): Int? {
    externo@ for (fila in matriz) {
        fila.forEach interno@ { valor ->
            if (valor % 2 != 0) return@interno
            if (valor > 100) return valor       // no local: sale de buscarPar
        }
    }
    return null
}
