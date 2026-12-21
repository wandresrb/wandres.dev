class Formulario {
    var titulo: String = "sin titulo"

    fun construir(): Panel = Panel().apply {
        titulo = "Alta de usuario"        // asigna a Panel.titulo
        this@Formulario.titulo = "Alta"   // asigna al de la clase
    }
}
