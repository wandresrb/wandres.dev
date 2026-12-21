val nombre = usuario.nombre ?: throw IllegalArgumentException("sin nombre")
val puerto = config["puerto"]?.toIntOrNull() ?: return null

val etiqueta: String = when (codigo) {
    0 -> "ok"
    1 -> "aviso"
    else -> throw IllegalStateException("codigo $codigo")
}
