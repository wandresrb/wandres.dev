.task {
    for await evento in fuente.eventos {
        procesar(evento)
    }
    // si la vista desaparece, el bucle se corta solo
}
