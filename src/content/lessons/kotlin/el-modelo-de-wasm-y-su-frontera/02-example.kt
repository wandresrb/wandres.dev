external interface Usuario : JsAny {
    val nombre: String
    val edad: Int
}

external fun crearUsuario(nombre: String, edad: Int): Usuario

// Un fragmento de JavaScript incrustado como funcion de nivel superior
fun urlActual(): String = js("window.location.href")
