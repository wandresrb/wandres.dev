class Panel {
    var titulo: String = ""

    fun preparar(v: Ventana) {
        v.apply { titulo = "Alta" }        // toca Ventana.titulo, no el de Panel
        v.also { ventana -> ventana.titulo = "Alta" }  // sin ambiguedad posible
    }
}
