// Con sujeto: igualdad, pertenencia a rango, comprobación de tipo
val categoria = when (codigo) {
    0 -> "vacio"
    in 1..9 -> "digito"
    in 10..99, in 100..999 -> "corto"
    is Int -> "entero grande"
    else -> "desconocido"
}

// Sin sujeto: cadena de condiciones arbitrarias
val nivel = when {
    temperatura > 40 -> "critico"
    temperatura > 30 -> "alto"
    hayAlerta && esNoche -> "vigilar"
    else -> "normal"
}
