val a = primeroOPorDefecto(listOf(1, 2, 3), 0)   // T = Int, por los argumentos
val b: List<String> = emptyList()                // T = String, por el tipo esperado
val c = emptyList<String>()                      // T = String, escrito a mano
// val d = emptyList()                           // error: ninguna fuente aporta nada
