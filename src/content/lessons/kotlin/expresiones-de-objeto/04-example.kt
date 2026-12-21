private fun interno() = object { val marca = 1 }
fun publico() = object { val marca = 1 }

fun uso() {
    interno().marca   // compila: el tipo anonimo se filtra en ambito privado
    publico().marca   // error: el tipo visto es Any
}
