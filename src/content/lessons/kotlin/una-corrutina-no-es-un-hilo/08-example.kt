suspend fun mal() {
    Thread.sleep(1_000)          // el hilo queda inutilizado un segundo
}

suspend fun bien() {
    delay(1_000)                 // punto de suspension: el hilo se va
}
