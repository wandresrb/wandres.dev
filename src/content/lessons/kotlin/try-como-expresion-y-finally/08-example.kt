// Defecto grave: el retorno se traga cualquier excepcion en vuelo
fun leer(): Int {
    try {
        return calcular()
    } finally {
        return -1        // el fallo desaparece sin dejar rastro
    }
}
