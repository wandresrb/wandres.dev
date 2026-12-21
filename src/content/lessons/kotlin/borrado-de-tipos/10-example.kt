fun contar(numeros: List<Int>) {
    if (numeros is List<Int>) {   // aceptado: el tipo estatico ya lo asegura
        println(numeros.sum())
    }
}
