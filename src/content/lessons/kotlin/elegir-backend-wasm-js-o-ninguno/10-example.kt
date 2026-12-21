@JsExport
class ValidadorDePedido(private val catalogo: Catalogo) {
    fun validar(lineas: Array<Linea>): Array<String> =
        lineas.flatMap { catalogo.problemasDe(it) }.toTypedArray()
}
