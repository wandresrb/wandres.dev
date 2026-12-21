val pagina = html {
    val documento = this
    head {
        titulo("Informe")
        this@html.body { }       // valido y visible: se sale al nivel superior
        documento.body { }       // equivalente, capturando antes la referencia
    }
}
