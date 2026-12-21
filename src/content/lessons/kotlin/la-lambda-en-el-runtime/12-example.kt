fun ejemplo(entrada: List<Int>) {
    val limite = 10                 // val: se copia dentro de la lambda
    var vistos = 0                  // var: se promociona a un envoltorio
    entrada.filter { it < limite }
        .forEach { vistos++ }
    println(vistos)
}
