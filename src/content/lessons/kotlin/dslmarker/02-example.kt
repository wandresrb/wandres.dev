class HtmlBuilder {
    fun head(bloque: HeadBuilder.() -> Unit) { /* ... */ }
    fun body(bloque: BodyBuilder.() -> Unit) { /* ... */ }
}

class HeadBuilder {
    fun titulo(texto: String) { /* ... */ }
}

fun html(bloque: HtmlBuilder.() -> Unit) = HtmlBuilder().apply(bloque)

val pagina = html {
    head {
        titulo("Informe")
        head { }        // compila: el receptor exterior sigue vigente
        body { }        // compila: y produce un cuerpo dentro de la cabecera
    }
}
