for pagina in paginas {
    if Task.isCancelled { return .parcial(acumulado) }   // salida valida
    acumulado += await descargar(pagina)
}
