descarga
    .retry(3) { causa -> causa is IOException }
    .catch { emit(Respuesta.Vacia) }
    .collect { procesar(it) }
