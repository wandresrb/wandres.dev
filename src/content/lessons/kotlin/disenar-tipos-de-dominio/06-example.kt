@JvmInline
value class Porcentaje private constructor(val base100: Int) {

    fun aplicarA(c: Centimos): Centimos = Centimos(c.valor * base100 / 100)

    companion object {
        fun de(v: Int): Porcentaje? = if (v in 0..100) Porcentaje(v) else null
        fun exacto(v: Int): Porcentaje = de(v) ?: error("porcentaje fuera de rango")
    }
}
