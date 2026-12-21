class Informe(var titulo: String) {
    // recalcula siempre: correcto y predecible
    val encabezado: String get() = titulo.uppercase()
}

class InformeFijo(titulo: String) {
    // congela en la construccion, en un instante que tu eliges
    val encabezado: String = titulo.uppercase()
}
