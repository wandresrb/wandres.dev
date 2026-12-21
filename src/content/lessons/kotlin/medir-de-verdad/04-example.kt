@State(Scope.Benchmark)
open class Datos {
    @Param("10", "1000", "100000")
    var tam: Int = 0
    lateinit var lista: List<Int>

    @Setup(Level.Trial)
    fun preparar() {
        lista = List(tam) { it }
    }
}

@Fork(3)
@Warmup(iterations = 5)
@Measurement(iterations = 10)
open class Comparativa {

    @Benchmark
    fun ansiosa(d: Datos): Int =
        d.lista.map { it * 2 }.filter { it % 3 == 0 }.sum()

    @Benchmark
    fun perezosa(d: Datos): Int =
        d.lista.asSequence().map { it * 2 }.filter { it % 3 == 0 }.sum()
}
