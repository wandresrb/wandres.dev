fun conBloque(t: String?) {
    if (t != null) { println(t.length) }
    // aqui t vuelve a ser String nulable: confluyeron dos caminos
}

fun conGuarda(t: String?) {
    if (t == null) return
    println(t.length)   // el camino nulo no llega: el hecho sobrevive
}
