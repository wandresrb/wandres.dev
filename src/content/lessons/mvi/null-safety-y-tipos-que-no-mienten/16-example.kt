@JvmInline value class Correo(val valor: String) {
    init { require(valor.contains("@")) { "correo invalido" } }
}
