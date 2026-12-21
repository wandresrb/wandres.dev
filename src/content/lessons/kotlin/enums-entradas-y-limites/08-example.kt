enum class Operacion {
    SUMA {
        override fun aplicar(a: Int, b: Int) = a + b
    },
    RESTA {
        override fun aplicar(a: Int, b: Int) = a - b
    };

    abstract fun aplicar(a: Int, b: Int): Int
}
