let tarea = Task {
    for await p in posiciones {      // cada await es un punto de observacion
        dibujar(p)
    }
    print("bucle terminado limpiamente")
}
tarea.cancel()
