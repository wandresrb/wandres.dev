fun <T> describir(valor: T): String = valor.toString()   // valor puede ser nulo
fun <T : Any> describirNoNulo(valor: T): String = valor.toString()

describir(null)          // compila: T se infiere como Nothing?
// describirNoNulo(null) // no compila: el limite prohibe la nulabilidad
