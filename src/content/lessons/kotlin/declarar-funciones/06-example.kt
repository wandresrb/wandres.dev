// No compila: el bloque exige tipo de retorno explicito.
// fun buscar(id: Int) {
//     if (id < 0) return null
//     return repo.get(id)
// }

// Con la firma escrita, el compilador comprueba en vez de adivinar.
fun buscar(id: Int): Usuario? {
    if (id < 0) return null
    return repo.get(id)
}
