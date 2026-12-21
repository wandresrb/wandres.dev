fun clasificar(x: Int): String {
    if (x > 0) return "positivo"
    fallar("solo admito positivos")
    // sin return final: el compilador acepta, la función no puede caer aquí
}
