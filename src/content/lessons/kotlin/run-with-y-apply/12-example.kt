class Servicio {
    private val politica: Politica = run {
        val bruto = leerPolitica()
        val ajustada = aplicarValoresPorDefecto(bruto)
        validar(ajustada)
        ajustada
    }
}
