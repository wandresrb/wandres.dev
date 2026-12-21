@JvmInline
value class Centimos(val valor: Long) {

    operator fun plus(otro: Centimos): Centimos = Centimos(valor + otro.valor)

    operator fun times(factor: Int): Centimos = Centimos(valor * factor)

    fun aEuros(): String = "%d,%02d".format(valor / 100, valor % 100)

    companion object {
        fun deEuros(euros: Int): Centimos = Centimos(euros * 100L)
    }
}
