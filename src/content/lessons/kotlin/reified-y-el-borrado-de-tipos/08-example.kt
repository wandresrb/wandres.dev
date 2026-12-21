inline fun <reified T> List<Any>.soloDe(): List<T> = filter { it is T }.map { it as T }

// En el punto de llamada la copia se especializa asi:
// entrada.filter { it is Usuario }.map { it as Usuario }
val usuarios: List<Usuario> = mezcla.soloDe()
