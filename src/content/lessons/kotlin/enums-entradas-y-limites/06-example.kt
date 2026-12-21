enum class Moneda(val simbolo: String, val decimales: Int) {
    EUR("€", 2),
    USD("$", 2),
    JPY("¥", 0);

    val esFraccionable: Boolean get() = decimales > 0
}
