// Esto termina en un abrir y cerrar de ojos y cabe en memoria
repeat(100_000) {
    lanzar { delay(1_000); contador.incrementAndGet() }
}

// Esto agota la memoria mucho antes de llegar al final
repeat(100_000) {
    Thread { Thread.sleep(1_000) }.start()
}
