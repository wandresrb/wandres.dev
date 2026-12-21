descarga.retryWhen { causa, intento ->
    if (causa is IOException && intento < 5) {
        delay(200L * (intento + 1))   // espera creciente
        true                          // reintentar
    } else false
}
