.task {
    for await p in modelo.posiciones { modelo.aplicar(p) }
}
