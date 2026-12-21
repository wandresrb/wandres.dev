private fun validarCupon(texto: String): String? = when {
    texto.isBlank()            -> null                       // aun no hay nada que decir
    texto.length < 4           -> "El cupon es demasiado corto"
    !texto.all(Char::isLetterOrDigit) -> "Solo letras y numeros"
    else                       -> null
}

CarritoIntent.CuponEscrito ->
    estado.copy(cupon = intent.texto, errorCupon = validarCupon(intent.texto))
