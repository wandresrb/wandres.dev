// La vista embebida no ve el tema: hay que trasladarle los valores.
val colorTexto = MaterialTheme.colorScheme.onSurface
AndroidView(
    factory = { contexto -> TextView(contexto) },
    update = { vista -> vista.setTextColor(colorTexto.toArgb()) },
)
