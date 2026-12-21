// La lambda se guarda: no queda mas remedio
inline fun registrar(noinline manejador: (Evento) -> Unit) {
    manejadores.add(manejador)
}

// La lambda se invoca, pero dentro de otra lambda que no se inserta
inline fun cadaSegundo(crossinline tarea: () -> Unit) {
    temporizador.programar { tarea() }
}
