// Todas estas construcciones son gratuitas o casi:
val nombre = usuario?.let { it.nombre } ?: "anonimo"
val punto = Punto(x, y).copy(y = 0.0)
val etiqueta = when (estado) { Estado.ACTIVO -> "on"; Estado.INACTIVO -> "off" }
val n = coleccion.count { it.valido }
