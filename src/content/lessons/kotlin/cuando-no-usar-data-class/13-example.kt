@JvmInline
value class IdUsuario(val valor: Long)

@JvmInline
value class Email(val valor: String) {
    init { require("@" in valor) { "Correo invalido" } }
}

fun cargar(id: IdUsuario): Usuario = TODO()
// cargar(IdPedido(7)) no compila: el compilador ya no confunde dos Long
