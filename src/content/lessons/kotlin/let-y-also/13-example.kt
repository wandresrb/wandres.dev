// Legitimo: un unico significado para la ausencia
val ciudad = usuario?.direccion?.ciudad?.nombre

// Ilegitimo: tres condiciones distintas comprimidas en un solo nulo
val listo = entrada?.let { validar(it) }?.let { autorizar(it) }?.let { firmar(it) }
