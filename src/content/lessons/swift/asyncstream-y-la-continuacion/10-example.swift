func lineas(de socket: Socket) -> AsyncThrowingStream<String, Error> {
    AsyncThrowingStream { continuation in
        socket.alRecibir = { continuation.yield($0) }
        socket.alFallar  = { continuation.finish(throwing: $0) }
        socket.alCerrar  = { continuation.finish() }
    }
}
