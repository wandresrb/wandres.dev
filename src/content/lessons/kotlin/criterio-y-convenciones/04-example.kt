// Ramificacion disfrazada: dos ramas que no se leen como dos ramas
val plan = usuario?.let {
    val nivel = calcularNivel(it)
    construirPlan(it, nivel)
} ?: run {
    registrarAnonimo()
    Plan.porDefecto()
}

// Lo mismo con las dos ramas a la misma altura
val plan = if (usuario == null) {
    registrarAnonimo()
    Plan.porDefecto()
} else {
    construirPlan(usuario, calcularNivel(usuario))
}
