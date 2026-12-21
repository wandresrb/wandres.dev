@JsExport
fun abrirSesionDeCalculo(): JsReference<Motor> = Motor().toJsReference()

@JsExport
fun alimentar(sesion: JsReference<Motor>, valor: Double) {
    sesion.get().acumular(valor)   // el estado nunca sale del modulo
}

@JsExport
fun resultado(sesion: JsReference<Motor>): Double = sesion.get().resultado()
