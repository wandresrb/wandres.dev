.task {
    for pagina in 0..<total {
        try Task.checkCancellation()          // aborta lanzando
        let bloque = await indexar(pagina)
        guard !Task.isCancelled else { return } // aborta en silencio
        acumular(bloque)
    }
}
