fun informe(vararg lineas: String, titulo: String = "Informe", ancho: Int = 80) {
    println(titulo.padEnd(ancho, '.'))
    lineas.forEach(::println)
}

informe("uno", "dos", titulo = "Resumen")   // titulo obligatoriamente nombrado
