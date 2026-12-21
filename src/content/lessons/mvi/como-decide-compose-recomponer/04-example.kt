// Pseudocodigo de lo que el compilador inserta en el prologo.
fun Cabecera(nombre: String, composer: Composer) {
    composer.startRestartGroup(claveDelSitioDeLlamada)
    val distinto = composer.changed(nombre)      // compara con el slot guardado
    if (distinto || !composer.skipping) {
        // cuerpo real de la funcion
    } else {
        composer.skipToGroupEnd()                // salta el subarbol entero
    }
    composer.endRestartGroup()
}
