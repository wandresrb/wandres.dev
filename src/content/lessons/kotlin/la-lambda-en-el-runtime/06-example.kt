class Escalador(private val factor: Int) {
    operator fun invoke(valor: Int): Int = valor * factor
}

val porTres = Escalador(3)
porTres(7)                              // se llama con parentesis sin ser lambda
listOf(1, 2, 3).map(porTres::invoke)    // y encaja donde se espera un tipo funcion
