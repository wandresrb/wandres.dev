val todasLasEtiquetas = articulos.flatMap { it.etiquetas }               // una lista por articulo
val sinDuplicados = articulos.flatMapTo(mutableSetOf()) { it.etiquetas } // deduplica al vuelo
val aplanada = listaDeListas.flatten()                                   // sin lambda
