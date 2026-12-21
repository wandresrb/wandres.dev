flujo.collectLatest { valor ->
    procesar(valor)   // puede quedar cancelado a medias
}
