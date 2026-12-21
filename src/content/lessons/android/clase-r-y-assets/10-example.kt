context.assets.open("modelos/clasificador.tflite").use { flujo ->
    val bytes = flujo.readBytes()
}

// El arbol se puede recorrer, cosa imposible con los recursos
val archivos: Array<String> = context.assets.list("modelos") ?: emptyArray()
