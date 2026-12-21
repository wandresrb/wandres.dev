@Benchmark
fun conSumidero(d: Datos, sumidero: Blackhole) {
    for (v in d.lista) sumidero.consume(v * 2)
}
