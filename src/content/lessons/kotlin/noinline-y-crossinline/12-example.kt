inline fun Vista.alPulsar(crossinline accion: () -> Unit) {
    // El objeto que implementa el escuchador sigue existiendo
    // pero el cuerpo de accion vive dentro de el, sin segunda instancia
    registrarEscuchador { accion() }
}
