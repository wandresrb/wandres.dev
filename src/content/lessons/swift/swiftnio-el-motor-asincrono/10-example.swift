let pool = NIOThreadPool(numberOfThreads: 4)
pool.start()

let resultado = try await pool.runIfActive {
    try bibliotecaDeCBloqueante.procesar(entrada)   // hilo aparte, nunca el EventLoop
}
