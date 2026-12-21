// Desde cualquier contexto asincrono, entrar un momento en el dominio principal
await MainActor.run { panel.titulo = "listo" }

// Desde un metodo sincrono que el framework garantiza en el hilo principal
nonisolated func urlSession(_ s: URLSession, didFinish t: URLSessionTask) {
    MainActor.assumeIsolated { panel.terminado = true }
}
