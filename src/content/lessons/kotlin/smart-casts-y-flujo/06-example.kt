fun k2(v: Any?) {
    val esTexto = v is String      // se guarda la evidencia
    if (esTexto) println(v.length) // K2 la recupera aqui
}
