interface Etiquetado {
    val nombre: String
    val etiqueta: String get() = nombre.uppercase()
}

class Producto : Etiquetado {
    // Se ejecuta antes de que nombre tenga valor: falla o miente.
    val cabecera = etiqueta
    override val nombre: String = "teclado"
}
