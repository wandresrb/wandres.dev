val medidor = rememberTextMeasurer()
Canvas(Modifier.fillMaxWidth().height(220.dp)) {
    divisiones.forEach { valor ->
        val y = ejeY.mapear(valor)
        drawLine(Color(0xFF313244), Offset(margenIzq, y), Offset(size.width, y), 1.dp.toPx())

        val etiqueta = medidor.measure(valor.toInt().toString(), estiloEtiqueta)
        drawText(
            textLayoutResult = etiqueta,
            topLeft = Offset(0f, y - etiqueta.size.height / 2f),
        )
    }
}
