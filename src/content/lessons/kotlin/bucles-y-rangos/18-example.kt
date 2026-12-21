lista.forEach {
    if (it == 0) return@forEach   // equivale a continue
    procesar(it)
}
