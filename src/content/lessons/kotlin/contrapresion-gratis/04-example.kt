val t = measureTimeMillis {
    flow { repeat(3) { delay(100); emit(it) } }   // 100 ms por valor
        .collect { delay(200) }                    // 200 ms por valor
}
// t ronda los 900 ms: es la suma, no el maximo
